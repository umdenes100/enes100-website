// Showcase award winners
// To show winners: type team name, set SHOW_AWARDS = true

import { FirebaseError } from "firebase/app";

export const SHOW_AWARDS = true;

export const AWARDS: { award: string; team: string }[] = [
	{ award: '🔥 Best Fire Mission 🔥', team: '\nStop, Drop, Roll' },
	{ award: '🫧 Best Hydrogen Missions 🫧', team: '\nArduino: The Last Water Bender\nGreen Machine' },
	{ award: '🌱 Best Seed Mission 🌱', team: '\nSprout' },
	{ award: '💧 Best Water Missions 💧', team: '\nAquaholics\nBOB\nWAVE' },
	{ award: '🧲 Best Data Mission 🧲', team: '\nJambo Bags' },
	{ award: '🟥 Best Materials Mission 🟥', team: '\nMatter Daddies' },
	{ award: '💡 Most Innovative Design 💡', team: '\n1. S.O.G.G.I.\n2. Kat in the Hat\n3. The Magic Mikes' },
	{ award: '🛠️ Best-Constructed Vehicle 🛠️', team: '\n1. Avengineers\n2. Pyromaniacs\n3. Water Bears' },
	{ award: '🌳 Sustainability Award for Low Impact to the Environment 🌳', team: '\nHonorable Mention: WAVE' }
];