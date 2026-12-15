import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';

function requireDb() {
  if (!db) {
    throw new Error('Database service is not configured.');
  }
  return db;
}

export async function ensureUserDoc(user, overrides = {}) {
  const database = requireDb();
  const userRef = doc(database, 'users', user.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    const payload = {
      fullName: overrides.fullName || user.displayName || '',
      email: user.email || '',
      role: 'student',
      profileCompleted: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(userRef, payload);
    return { id: user.uid, ...payload };
  }

  const data = snap.data();
  const updates = {};
  if (overrides.fullName && overrides.fullName !== data.fullName) {
    updates.fullName = overrides.fullName;
  }
  if (user.email && user.email !== data.email) {
    updates.email = user.email;
  }
  if (Object.keys(updates).length > 0) {
    updates.updatedAt = serverTimestamp();
    await updateDoc(userRef, updates);
  }
  return { id: user.uid, ...data, ...updates };
}

export async function loadStudentWorkspace(uid) {
  const database = requireDb();
  const userRef = doc(database, 'users', uid);
  const profileRef = doc(database, 'users', uid, 'profile', 'main');
  const settingsRef = doc(database, 'users', uid, 'settings', 'preferences');
  const roadmapRef = doc(database, 'users', uid, 'roadmaps', 'current');

  const [userSnap, profileSnap, settingsSnap, roadmapSnap, jdsSnap, projectsSnap, analysesSnap] =
    await Promise.all([
      getDoc(userRef),
      getDoc(profileRef),
      getDoc(settingsRef),
      getDoc(roadmapRef),
      getDocs(query(collection(database, 'users', uid, 'jobDescriptions'), orderBy('createdAt', 'desc'))),
      getDocs(query(collection(database, 'users', uid, 'projects'), orderBy('createdAt', 'desc'))),
      getDocs(query(collection(database, 'users', uid, 'skillAnalyses'), orderBy('analysisDate', 'desc'))),
    ]);

  const userDoc = userSnap.exists() ? { id: userSnap.id, ...userSnap.data() } : null;
  const profile = profileSnap.exists() ? profileSnap.data() : {};
  const settingsDoc = settingsSnap.exists() ? settingsSnap.data() : {};
  const roadmap = roadmapSnap.exists() ? { id: roadmapSnap.id, ...roadmapSnap.data() } : null;

  const jds = jdsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const projects = projectsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const latestAnalysis = analysesSnap.docs.length
    ? { id: analysesSnap.docs[0].id, ...analysesSnap.docs[0].data() }
    : null;

  return {
    userDoc,
    profile,
    settings: {
      reminders: settingsDoc.notificationPreferences?.weeklyMilestoneReminders ?? true,
      includeEvidenceInPdf: settingsDoc.accountPreferences?.includeEvidenceInPdf ?? true,
      targetRole: settingsDoc.accountPreferences?.targetRole || profile.targetRole || '',
      learningStyle: settingsDoc.accountPreferences?.learningStyle || profile.learningStyle || '',
    },
    roadmap,
    jds,
    projects,
    latestAnalysis,
  };
}

export async function saveStudentProfile(uid, profileData) {
  const database = requireDb();
  const profileRef = doc(database, 'users', uid, 'profile', 'main');
  const userRef = doc(database, 'users', uid);

  const payload = {
    ...profileData,
    updatedAt: serverTimestamp(),
  };

  await Promise.all([
    setDoc(profileRef, payload, { merge: true }),
    setDoc(
      userRef,
      {
        fullName: profileData.fullName || '',
        profileCompleted: Boolean(profileData.targetRole),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    ),
  ]);
}

export async function updateSkillLevelInFirestore(uid, existingSkills) {
  const database = requireDb();
  await setDoc(
    doc(database, 'users', uid, 'profile', 'main'),
    {
      existingSkills,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function attachSkillEvidenceInFirestore(uid, skillEvidence) {
  const database = requireDb();
  await setDoc(
    doc(database, 'users', uid, 'profile', 'main'),
    {
      skillEvidence,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function saveJobDescriptionInFirestore(uid, jdRecord, existingJds = []) {
  const database = requireDb();
  const colRef = collection(database, 'users', uid, 'jobDescriptions');
  const batch = writeBatch(database);

  existingJds.forEach((item) => {
    if (item.active && item.id) {
      batch.update(doc(database, 'users', uid, 'jobDescriptions', item.id), { active: false });
    }
  });
  await batch.commit();

  const docRef = await addDoc(colRef, {
    ...jdRecord,
    active: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function setActiveJobDescriptionInFirestore(uid, activeId, existingJds = []) {
  const database = requireDb();
  const batch = writeBatch(database);
  existingJds.forEach((item) => {
    if (item.id) {
      batch.update(doc(database, 'users', uid, 'jobDescriptions', item.id), {
        active: item.id === activeId,
      });
    }
  });
  await batch.commit();
}

export async function updateJobDescriptionRequirementsInFirestore(uid, jdId, extractedRequirements) {
  const database = requireDb();
  await updateDoc(doc(database, 'users', uid, 'jobDescriptions', jdId), {
    extractedRequirements,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteJobDescriptionInFirestore(uid, jdId) {
  const database = requireDb();
  await deleteDoc(doc(database, 'users', uid, 'jobDescriptions', jdId));
}

export async function saveSkillAnalysisInFirestore(uid, analysis) {
  const database = requireDb();
  const ref = doc(database, 'users', uid, 'skillAnalyses', 'latest');
  await setDoc(ref, {
    ...analysis,
    analysisDate: serverTimestamp(),
  });
}

export async function saveRoadmapInFirestore(uid, roadmapData) {
  const database = requireDb();
  const ref = doc(database, 'users', uid, 'roadmaps', 'current');
  await setDoc(ref, {
    ...roadmapData,
    updatedAt: serverTimestamp(),
  });
}

export async function createProjectInFirestore(uid, projectData) {
  const database = requireDb();
  const docRef = await addDoc(collection(database, 'users', uid, 'projects'), {
    ...projectData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateProjectInFirestore(uid, projectId, projectData) {
  const database = requireDb();
  await updateDoc(doc(database, 'users', uid, 'projects', projectId), {
    ...projectData,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProjectInFirestore(uid, projectId) {
  const database = requireDb();
  await deleteDoc(doc(database, 'users', uid, 'projects', projectId));
}

export async function saveSettingsInFirestore(uid, settings) {
  const database = requireDb();
  await setDoc(
    doc(database, 'users', uid, 'settings', 'preferences'),
    {
      notificationPreferences: {
        weeklyMilestoneReminders: settings.reminders !== false,
      },
      accountPreferences: {
        includeEvidenceInPdf: settings.includeEvidenceInPdf !== false,
        targetRole: settings.targetRole || '',
        learningStyle: settings.learningStyle || '',
      },
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function deleteUserFirestoreData(uid) {
  const database = requireDb();
  const conversations = await getDocs(collection(database, 'users', uid, 'conversations'));
  for (const conversation of conversations.docs) {
    const messages = await getDocs(collection(database, 'users', uid, 'conversations', conversation.id, 'messages'));
    for (let start = 0; start < messages.docs.length; start += 450) {
      const batch = writeBatch(database);
      messages.docs.slice(start, start + 450).forEach((message) => batch.delete(message.ref));
      await batch.commit();
    }
  }
  const subcollections = ['profile', 'jobDescriptions', 'skillAnalyses', 'roadmaps', 'projects', 'settings', 'conversations'];

  for (const sub of subcollections) {
    const snap = await getDocs(collection(database, 'users', uid, sub));
    if (!snap.empty) {
      const batch = writeBatch(database);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
  }
  await deleteDoc(doc(database, 'users', uid));
}
