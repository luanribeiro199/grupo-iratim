import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// Inicializa o Firestore com a base específica do projeto
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export default app;
