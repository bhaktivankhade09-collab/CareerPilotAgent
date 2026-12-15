import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  verifyBeforeUpdateEmail,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured, mapAuthError } from '../lib/firebase';
import {
  attachSkillEvidenceInFirestore,
  createProjectInFirestore,
  deleteJobDescriptionInFirestore,
  deleteProjectInFirestore,
  deleteUserFirestoreData,
  ensureUserDoc,
  loadStudentWorkspace,
  saveJobDescriptionInFirestore,
  saveRoadmapInFirestore,
  saveSettingsInFirestore,
  saveSkillAnalysisInFirestore,
  saveStudentProfile,
  setActiveJobDescriptionInFirestore,
  updateJobDescriptionRequirementsInFirestore,
  updateProjectInFirestore,
  updateSkillLevelInFirestore,
} from '../lib/firestoreService';
import {
  analyzeJobDescriptionApi,
  analyzeSkillGapApi,
  compareCompaniesApi,
  deleteAccountBackendApi,
  downloadPdfReportApi,
  generateRoadmapApi,
} from '../lib/apiClient';

const DEFAULT_SETTINGS = {
  reminders: true,
  includeEvidenceInPdf: true,
  targetRole: '',
  learningStyle: '',
};

const CareerPilotContext = createContext(null);

export function CareerPilotProvider({ children }) {
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(isFirebaseConfigured));
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [workspaceError, setWorkspaceError] = useState('');

  const [userDoc, setUserDoc] = useState(null);
  const [profile, setProfile] = useState({});
  const [jds, setJds] = useState([]);
  const [projects, setProjects] = useState([]);
  const [roadmap, setRoadmap] = useState(null);
  const [latestAnalysis, setLatestAnalysis] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
  }, []);

  const clearToast = useCallback(() => {
    setToastMessage('');
  }, []);

  const resetWorkspaceState = useCallback(() => {
    setUserDoc(null);
    setProfile({});
    setJds([]);
    setProjects([]);
    setRoadmap(null);
    setLatestAnalysis(null);
    setAnalysisError('');
    setSettings(DEFAULT_SETTINGS);
    setWorkspaceError('');
  }, []);

  const reloadWorkspace = useCallback(async (user) => {
    if (!user) {
      resetWorkspaceState();
      return null;
    }
    setWorkspaceLoading(true);
    setWorkspaceError('');
    try {
      const ensured = await ensureUserDoc(user);
      const data = await loadStudentWorkspace(user.uid);
      setUserDoc(data.userDoc || ensured);
      setProfile(data.profile || {});
      setJds(data.jds || []);
      setProjects(data.projects || []);
      setRoadmap(data.roadmap || null);
      setLatestAnalysis(data.latestAnalysis || null);
      setSettings(data.settings || DEFAULT_SETTINGS);
      return data;
    } catch (err) {
      setWorkspaceError(err.message || 'Unable to load your student workspace right now.');
      return null;
    } finally {
      setWorkspaceLoading(false);
    }
  }, [resetWorkspaceState]);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return undefined;
    }
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (user) {
        await reloadWorkspace(user);
      } else {
        resetWorkspaceState();
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, [reloadWorkspace, resetWorkspaceState]);

  const requireConfiguredAuth = () => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Authentication service is not configured yet for this environment.');
    }
    return auth;
  };

  const registerStudent = useCallback(async ({ fullName, email, password }) => {
    const firebaseAuth = requireConfiguredAuth();
    try {
      await setPersistence(firebaseAuth, browserLocalPersistence);
      const cred = await createUserWithEmailAndPassword(firebaseAuth, email, password);
      await updateProfile(cred.user, { displayName: fullName });
      await ensureUserDoc(cred.user, { fullName });
      await reloadWorkspace(cred.user);
      return cred.user;
    } catch (err) {
      throw new Error(mapAuthError(err));
    }
  }, [reloadWorkspace]);

  const loginStudent = useCallback(async ({ email, password, rememberMe = true }) => {
    const firebaseAuth = requireConfiguredAuth();
    try {
      await setPersistence(
        firebaseAuth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence
      );
      const cred = await signInWithEmailAndPassword(firebaseAuth, email, password);
      await reloadWorkspace(cred.user);
      return cred.user;
    } catch (err) {
      throw new Error(mapAuthError(err));
    }
  }, [reloadWorkspace]);

  const loginWithGoogle = useCallback(async () => {
    const firebaseAuth = requireConfiguredAuth();
    try {
      await setPersistence(firebaseAuth, browserLocalPersistence);
      const cred = await signInWithPopup(firebaseAuth, googleProvider);
      await ensureUserDoc(cred.user);
      await reloadWorkspace(cred.user);
      return cred.user;
    } catch (err) {
      throw new Error(mapAuthError(err));
    }
  }, [reloadWorkspace]);

  const sendPasswordReset = useCallback(async (email) => {
    const firebaseAuth = requireConfiguredAuth();
    try {
      await sendPasswordResetEmail(firebaseAuth, email);
    } catch (err) {
      throw new Error(mapAuthError(err));
    }
  }, []);

  const logoutStudent = useCallback(async () => {
    if (auth) {
      await signOut(auth);
    }
    resetWorkspaceState();
  }, [resetWorkspaceState]);

  const updateStudentEmail = useCallback(async (newEmail, currentPassword) => {
    const firebaseAuth = requireConfiguredAuth();
    const user = firebaseAuth.currentUser;
    if (!user) throw new Error('You must be signed in to update your email.');
    try {
      const hasPasswordProvider = user.providerData.some((p) => p.providerId === 'password');
      if (hasPasswordProvider) {
        const cred = EmailAuthProvider.credential(user.email, currentPassword);
        await reauthenticateWithCredential(user, cred);
      } else {
        await reauthenticateWithPopup(user, googleProvider);
      }
      await verifyBeforeUpdateEmail(user, newEmail);
    } catch (err) {
      throw new Error(mapAuthError(err));
    }
  }, []);

  const deleteStudentAccount = useCallback(async (currentPassword = '') => {
    const firebaseAuth = requireConfiguredAuth();
    const user = firebaseAuth.currentUser;
    if (!user) throw new Error('No active account session found.');
    try {
      const hasPasswordProvider = user.providerData.some((p) => p.providerId === 'password');
      if (hasPasswordProvider) {
        if (!currentPassword) {
          throw new Error('Enter your current password to confirm account deletion.');
        }
        const cred = EmailAuthProvider.credential(user.email, currentPassword);
        await reauthenticateWithCredential(user, cred);
      } else {
        await reauthenticateWithPopup(user, googleProvider);
      }

      try {
        await deleteAccountBackendApi();
      } catch {
        // Fallback to client-side Firestore deletion if backend is unreachable
        await deleteUserFirestoreData(user.uid);
      }
      await deleteUser(user);
      resetWorkspaceState();
    } catch (err) {
      throw new Error(mapAuthError(err));
    }
  }, [resetWorkspaceState]);

  const refreshSkillGapAnalysis = useCallback(
    async ({
      nextJds = jds,
      nextProfile = profile,
      nextProjects = projects,
      silent = false,
    } = {}) => {
      if (!authUser) return null;
      if (!nextJds.length) {
        setLatestAnalysis(null);
        setAnalysisError('');
        return null;
      }

      setAnalysisLoading(true);
      setAnalysisError('');
      try {
        const payload = {
          job_descriptions: nextJds.map((jd) => ({
            id: jd.id,
            company: jd.company,
            job_title: jd.jobTitle || jd.title || '',
            experience_level: jd.experienceLevel || jd.exp || '',
            extracted_requirements: jd.extractedRequirements || {
              mandatory_technical_skills: (jd.mandatory || []).map((s) => s.label || s),
              preferred_technical_skills: (jd.preferred || []).map((s) => s.label || s),
              programming_languages: [],
              frameworks_and_libraries: [],
              tools_and_platforms: [],
              databases: [],
              education_requirements: jd.qualifications ? [jd.qualifications] : [],
              experience_requirements: jd.exp || '',
              soft_skills: jd.softSkills ? [jd.softSkills] : [],
              certifications: [],
            },
          })),
          existing_skills: nextProfile.existingSkills || {},
          skill_evidence: nextProfile.skillEvidence || {},
          projects: nextProjects.map((p) => ({
            id: p.id,
            project_name: p.projectName || p.title || '',
            description: p.description || p.desc || '',
            technologies: p.technologies || [],
            repository_url: p.repositoryUrl || p.repo || '',
            skills_demonstrated: p.skillsDemonstrated || p.skills || [],
            status: p.status || 'Completed',
          })),
        };
        const result = await analyzeSkillGapApi(payload);
        setLatestAnalysis(result);
        await saveSkillAnalysisInFirestore(authUser.uid, result);
        return result;
      } catch (err) {
        const msg = err.message || 'Unable to compute skill gap analysis.';
        setAnalysisError(msg);
        if (!silent) throw err;
        return null;
      } finally {
        setAnalysisLoading(false);
      }
    },
    [authUser, jds, profile, projects]
  );

  const saveOnboardingProfile = useCallback(
    async (payload) => {
      if (!authUser) throw new Error('Sign in required.');
      const nextProfile = {
        ...profile,
        ...payload,
        fullName: payload.fullName || authUser.displayName || '',
      };
      await saveStudentProfile(authUser.uid, nextProfile);
      if (payload.fullName && auth?.currentUser && payload.fullName !== auth.currentUser.displayName) {
        await updateProfile(auth.currentUser, { displayName: payload.fullName });
      }
      setProfile(nextProfile);
      setUserDoc((prev) => ({
        ...(prev || {}),
        fullName: nextProfile.fullName,
        profileCompleted: Boolean(nextProfile.targetRole),
      }));
      if (jds.length) {
        await refreshSkillGapAnalysis({ nextProfile, silent: true });
      }
    },
    [authUser, jds.length, profile, refreshSkillGapAnalysis]
  );

  const updateSkillLevel = useCallback(
    async (skillName, level) => {
      if (!authUser) throw new Error('Sign in required.');
      const nextSkills = {
        ...(profile.existingSkills || {}),
        [skillName]: level,
      };
      const nextProfile = { ...profile, existingSkills: nextSkills };
      setProfile(nextProfile);
      await updateSkillLevelInFirestore(authUser.uid, nextSkills);
      if (jds.length) {
        await refreshSkillGapAnalysis({ nextProfile, silent: true });
      }
    },
    [authUser, jds.length, profile, refreshSkillGapAnalysis]
  );

  const attachSkillEvidence = useCallback(
    async (skillName, url, note = '') => {
      if (!authUser) throw new Error('Sign in required.');
      const nextEvidence = {
        ...(profile.skillEvidence || {}),
        [skillName]: {
          url,
          note,
          verified: false,
          status: 'Evidence Linked',
          linkedAt: new Date().toISOString(),
        },
      };
      const nextProfile = { ...profile, skillEvidence: nextEvidence };
      setProfile(nextProfile);
      await attachSkillEvidenceInFirestore(authUser.uid, nextEvidence);
      if (jds.length) {
        await refreshSkillGapAnalysis({ nextProfile, silent: true });
      }
    },
    [authUser, jds.length, profile, refreshSkillGapAnalysis]
  );

  const analyzeJobDescription = useCallback(async (payload) => {
    return analyzeJobDescriptionApi(payload);
  }, []);

  const saveJobDescription = useCallback(
    async (jdData) => {
      if (!authUser) throw new Error('Sign in required.');
      const newId = await saveJobDescriptionInFirestore(authUser.uid, jdData, jds);
      const created = {
        ...jdData,
        id: newId,
        active: true,
        createdAtLocal: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      };
      const nextJds = [created, ...jds.map((item) => ({ ...item, active: false }))];
      setJds(nextJds);
      await refreshSkillGapAnalysis({ nextJds, silent: true });
      return created;
    },
    [authUser, jds, refreshSkillGapAnalysis]
  );

  const updateJobDescriptionRequirements = useCallback(
    async (jdId, extractedRequirements) => {
      if (!authUser) throw new Error('Sign in required.');
      await updateJobDescriptionRequirementsInFirestore(authUser.uid, jdId, extractedRequirements);
      const nextJds = jds.map((item) =>
        item.id === jdId ? { ...item, extractedRequirements } : item
      );
      setJds(nextJds);
      await refreshSkillGapAnalysis({ nextJds, silent: true });
    },
    [authUser, jds, refreshSkillGapAnalysis]
  );

  const selectActiveJobDescription = useCallback(
    async (jdId) => {
      if (!authUser) return;
      await setActiveJobDescriptionInFirestore(authUser.uid, jdId, jds);
      setJds((prev) => prev.map((item) => ({ ...item, active: item.id === jdId })));
    },
    [authUser, jds]
  );

  const deleteJobDescription = useCallback(
    async (jdId) => {
      if (!authUser) return;
      await deleteJobDescriptionInFirestore(authUser.uid, jdId);
      const nextJds = jds.filter((item) => item.id !== jdId);
      setJds(nextJds);
      await refreshSkillGapAnalysis({ nextJds, silent: true });
    },
    [authUser, jds, refreshSkillGapAnalysis]
  );

  const generateRoadmap = useCallback(
    async ({ duration, hoursPerDay }) => {
      if (!authUser) throw new Error('Sign in required.');
      const activeJd = jds.find((j) => j.active) || jds[0] || null;
      const missingSkills = (latestAnalysis?.items || [])
        .filter((i) => ['Missing', 'Partially matched', 'Not yet verified'].includes(i.category))
        .map((i) => i.skill);

      const payload = {
        target_role: profile.targetRole || settings.targetRole || 'Software Engineer',
        current_level: profile.currentLevel || 'Student / Entry Level',
        target_timeline: duration || profile.targetTimeline || '6 months',
        available_study_hours: hoursPerDay || profile.availableStudyHours || '2 hours / day',
        learning_style:
          profile.learningStyle || settings.learningStyle || 'Project-first with targeted documentation',
        existing_skills: profile.existingSkills || {},
        missing_skills: missingSkills,
        selected_job_description: activeJd
          ? {
              company: activeJd.company,
              job_title: activeJd.jobTitle || '',
              mandatory_technical_skills:
                activeJd.extractedRequirements?.mandatory_technical_skills || [],
              preferred_technical_skills:
                activeJd.extractedRequirements?.preferred_technical_skills || [],
            }
          : null,
      };

      const generated = await generateRoadmapApi(payload);
      const previousDoneMap = {};
      (roadmap?.tasks || []).forEach((t) => {
        if (t.done) previousDoneMap[t.id] = true;
      });

      const mergedTasks = (generated.tasks || []).map((t) => ({
        ...t,
        done: Boolean(previousDoneMap[t.id]),
      }));
      const completedCount = mergedTasks.filter((t) => t.done).length;
      const nextRoadmap = {
        ...generated,
        tasks: mergedTasks,
        completionProgress: mergedTasks.length
          ? Math.round((completedCount / mergedTasks.length) * 100)
          : 0,
        studyNote: roadmap?.studyNote || '',
        generatedAt: new Date().toISOString(),
      };

      await saveRoadmapInFirestore(authUser.uid, nextRoadmap);
      setRoadmap(nextRoadmap);
      return nextRoadmap;
    },
    [authUser, jds, latestAnalysis, profile, roadmap, settings]
  );

  const toggleRoadmapTask = useCallback(
    async (taskId, done) => {
      if (!authUser || !roadmap) return;
      const tasks = (roadmap.tasks || []).map((t) =>
        t.id === taskId ? { ...t, done } : t
      );
      const completedCount = tasks.filter((t) => t.done).length;
      const nextRoadmap = {
        ...roadmap,
        tasks,
        completionProgress: tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0,
      };
      setRoadmap(nextRoadmap);
      await saveRoadmapInFirestore(authUser.uid, nextRoadmap);
    },
    [authUser, roadmap]
  );

  const saveRoadmapNote = useCallback(
    async (studyNote) => {
      if (!authUser || !roadmap) return;
      const nextRoadmap = { ...roadmap, studyNote };
      setRoadmap(nextRoadmap);
      await saveRoadmapInFirestore(authUser.uid, nextRoadmap);
    },
    [authUser, roadmap]
  );

  const saveProject = useCallback(
    async (projectData, editingId = null) => {
      if (!authUser) throw new Error('Sign in required.');
      let nextProjects;
      if (editingId) {
        await updateProjectInFirestore(authUser.uid, editingId, projectData);
        nextProjects = projects.map((p) =>
          p.id === editingId ? { ...p, ...projectData } : p
        );
      } else {
        const newId = await createProjectInFirestore(authUser.uid, projectData);
        nextProjects = [{ id: newId, ...projectData }, ...projects];
      }
      setProjects(nextProjects);
      if (jds.length) {
        await refreshSkillGapAnalysis({ nextProjects, silent: true });
      }
    },
    [authUser, jds.length, projects, refreshSkillGapAnalysis]
  );

  const deleteProject = useCallback(
    async (projectId) => {
      if (!authUser) return;
      await deleteProjectInFirestore(authUser.uid, projectId);
      const nextProjects = projects.filter((p) => p.id !== projectId);
      setProjects(nextProjects);
      if (jds.length) {
        await refreshSkillGapAnalysis({ nextProjects, silent: true });
      }
    },
    [authUser, jds.length, projects, refreshSkillGapAnalysis]
  );

  const compareCompanies = useCallback(
    async (selectedJds) => {
      const payload = {
        job_descriptions: selectedJds.map((jd) => ({
          id: jd.id,
          company: jd.company,
          job_title: jd.jobTitle || '',
          experience_level: jd.experienceLevel || '',
          extracted_requirements: jd.extractedRequirements || {
            mandatory_technical_skills: [],
            preferred_technical_skills: [],
            programming_languages: [],
            frameworks_and_libraries: [],
            tools_and_platforms: [],
            databases: [],
            education_requirements: [],
            experience_requirements: '',
            soft_skills: [],
            certifications: [],
          },
        })),
        existing_skills: profile.existingSkills || {},
        skill_evidence: profile.skillEvidence || {},
        projects: projects.map((p) => ({
          id: p.id,
          project_name: p.projectName || '',
          description: p.description || '',
          technologies: p.technologies || [],
          repository_url: p.repositoryUrl || '',
          skills_demonstrated: p.skillsDemonstrated || [],
          status: p.status || 'Completed',
        })),
      };
      return compareCompaniesApi(payload);
    },
    [profile.existingSkills, profile.skillEvidence, projects]
  );

  const downloadPdfReport = useCallback(async () => {
    const payload = {
      student: {
        full_name: profile.fullName || userDoc?.fullName || authUser?.displayName || 'Student',
        email: authUser?.email || '',
        university: profile.university || '',
        degree: profile.degree || '',
        branch: profile.branch || '',
        graduation_year: profile.graduationYear || '',
        target_role: profile.targetRole || settings.targetRole || '',
        target_timeline: profile.targetTimeline || '',
        available_study_hours: profile.availableStudyHours || '',
      },
      existing_skills: profile.existingSkills || {},
      skill_evidence: profile.skillEvidence || {},
      job_descriptions: jds.map((jd) => ({
        id: jd.id,
        company: jd.company,
        job_title: jd.jobTitle || '',
        experience_level: jd.experienceLevel || '',
        extracted_requirements: jd.extractedRequirements || {},
      })),
      skill_analysis: latestAnalysis || null,
      roadmap: roadmap || null,
      projects:
        settings.includeEvidenceInPdf !== false
          ? projects.map((p) => ({
              id: p.id,
              project_name: p.projectName || '',
              description: p.description || '',
              technologies: p.technologies || [],
              repository_url: p.repositoryUrl || '',
              skills_demonstrated: p.skillsDemonstrated || [],
              status: p.status || 'Completed',
            }))
          : [],
      include_evidence_links: settings.includeEvidenceInPdf !== false,
    };

    const { blob, filename } = await downloadPdfReportApi(payload);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [authUser, jds, latestAnalysis, profile, projects, roadmap, settings, userDoc]);

  const updatePreferences = useCallback(
    async (partial) => {
      if (!authUser) throw new Error('Sign in required.');
      const nextSettings = { ...settings, ...partial };
      setSettings(nextSettings);
      await saveSettingsInFirestore(authUser.uid, nextSettings);
      if (partial.targetRole || partial.learningStyle) {
        const nextProfile = {
          ...profile,
          targetRole: partial.targetRole ?? profile.targetRole,
          learningStyle: partial.learningStyle ?? profile.learningStyle,
        };
        setProfile(nextProfile);
        await saveStudentProfile(authUser.uid, nextProfile);
      }
    },
    [authUser, profile, settings]
  );

  const updatePersonalName = useCallback(
    async (fullName) => {
      if (!authUser) throw new Error('Sign in required.');
      const nextProfile = { ...profile, fullName };
      setProfile(nextProfile);
      setUserDoc((prev) => ({ ...(prev || {}), fullName }));
      await saveStudentProfile(authUser.uid, nextProfile);
      if (auth?.currentUser) {
        await updateProfile(auth.currentUser, { displayName: fullName });
      }
    },
    [authUser, profile]
  );

  const studentDisplay = useMemo(() => {
    const fullName = profile.fullName || userDoc?.fullName || authUser?.displayName || '';
    const firstName = fullName ? fullName.split(/\s+/)[0] : '';
    const initials = fullName
      ? fullName
          .split(/\s+/)
          .slice(0, 2)
          .map((p) => p[0].toUpperCase())
          .join('')
      : 'CP';
    const meta = profile.branch
      ? `${profile.branch}${profile.graduationYear ? ` ${profile.graduationYear}` : ''}`
      : authUser?.email || 'Career Workspace';

    return {
      fullName: fullName || 'Student Account',
      rawName: fullName,
      firstName,
      initials,
      meta,
      email: authUser?.email || userDoc?.email || '',
    };
  }, [authUser, profile.branch, profile.fullName, profile.graduationYear, userDoc]);

  const value = {
    authUser,
    authLoading,
    workspaceLoading,
    workspaceError,
    isFirebaseConfigured,
    userDoc,
    profile,
    jds,
    projects,
    roadmap,
    latestAnalysis,
    analysisLoading,
    analysisError,
    settings,
    studentDisplay,
    toastMessage,
    showToast,
    clearToast,
    reloadWorkspace,
    registerStudent,
    loginStudent,
    loginWithGoogle,
    sendPasswordReset,
    logoutStudent,
    updateStudentEmail,
    deleteStudentAccount,
    saveOnboardingProfile,
    updateSkillLevel,
    attachSkillEvidence,
    analyzeJobDescription,
    saveJobDescription,
    updateJobDescriptionRequirements,
    selectActiveJobDescription,
    deleteJobDescription,
    refreshSkillGapAnalysis,
    generateRoadmap,
    toggleRoadmapTask,
    saveRoadmapNote,
    saveProject,
    deleteProject,
    compareCompanies,
    downloadPdfReport,
    updatePreferences,
    updatePersonalName,
  };

  return <CareerPilotContext.Provider value={value}>{children}</CareerPilotContext.Provider>;
}

export function useCareerPilot() {
  const ctx = useContext(CareerPilotContext);
  if (!ctx) {
    throw new Error('useCareerPilot must be used within CareerPilotProvider');
  }
  return ctx;
}
