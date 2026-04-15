const OpenAI = require('openai');
const Experience = require('../models/Experience');
const JobOffer = require('../models/JobOffer');
const User = require('../models/User');
const Profile = require('../models/Profile');
const Education = require('../models/Education');
const Skill = require('../models/Skill');
const Language = require('../models/Language');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

class AIService {
  // --- HELPER : Récupération globale des données ---
  async getUserCompleteData(userId) {
    const [profile, experiences, educations, skills, languages] = await Promise.all([
      Profile.findOne({ userId }),
      Experience.find({ userId }).sort({ startDate: -1 }),
      Education.find({ userId }).sort({ startDate: -1 }),
      Skill.find({ userId }),
      Language.find({ userId })
    ]);
    return { profile, experiences, educations, skills, languages };
  }

  // --- 1. AMÉLIORATION D'EXPÉRIENCE ---
  async improveExperience(experienceId) {
    const experience = await Experience.findById(experienceId);
    if (!experience) throw new Error("Expérience introuvable");

    const prompt = `En tant qu'expert en recrutement, réécris cette expérience pour un CV haut de gamme :
    Poste : ${experience.position}
    Entreprise : ${experience.company}
    Description actuelle : ${experience.description}
    
    CONSIGNES : Utilise des verbes d'action puissants, la méthode STAR, et formate le résultat avec des bullet points clairs.`;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "system", content: "Tu es un coach en carrière expert en tech." }, { role: "user", content: prompt }],
      temperature: 0.7,
    });

    return response.choices[0].message.content;
  }

  // --- 2. LETTRE DE MOTIVATION ---
 async generateCoverLetter(userId, jobOfferId) {
    // 1. On récupère TOUTES les sources de données
    const [data, userAccount, jobOffer] = await Promise.all([
      this.getUserCompleteData(userId),
      User.findById(userId), // On va chercher le User pour avoir firstName/lastName
      JobOffer.findById(jobOfferId)
    ]);

    if (!jobOffer) throw new Error("Offre introuvable.");

    // 2. On prépare les variables réelles
    const profile = data.profile;
    const firstName = userAccount?.firstName || "Prénom";
    const lastName = userAccount?.lastName || "Nom";
    const today = new Date().toLocaleDateString('fr-FR');

    const prompt = `
    Rédige une lettre de motivation formelle en français.
    
    COORDONNÉES DU CANDIDAT (À ÉCRIRE RÉELLEMENT EN HAUT À GAUCHE) :
    ${firstName} ${lastName}
    ${profile?.professionalTitle || 'Développeur'}
    ${profile?.address || ''}
    ${profile?.phone || ''}
    
    DATE : ${today}

    ENTREPRISE CIBLE :
    ${jobOffer.company}
    Poste : ${jobOffer.title}

    CONSIGNES :
    - NE PAS utiliser de crochets comme [Prénom]. Utilise directement ${firstName} ${lastName}.
    - Si une information est manquante, ignore la ligne au lieu de mettre des crochets.
    - Utilise les compétences suivantes du candidat : ${data.skills.map(s => s.name).join(', ')}.
    - Termine la lettre par "Cordialement," suivi de ${firstName} ${lastName}.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "system", content: "Tu es un rédacteur professionnel. Tu ne laisses jamais de texte générique entre crochets." }, { role: "user", content: prompt }],
    });

    return response.choices[0].message.content;
}

  // --- 3. EMAIL DE CANDIDATURE ---
  async generateEmail(userId, jobOfferId) {
    const data = await this.getUserCompleteData(userId);
    const jobOffer = await JobOffer.findById(jobOfferId);
    
    if (!jobOffer) throw new Error("Offre introuvable.");

    const prompt = `Rédige un court email de candidature (max 150 mots) pour le poste de ${jobOffer.title} chez ${jobOffer.company}. 
    Le candidat est ${data.profile?.firstName} ${data.profile?.lastName}. L'email doit être pro, direct et donner envie d'ouvrir le CV.`;
    
    const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
    });
    return response.choices[0].message.content;
  }

  // --- 4. RÉSUMÉ DE PROFIL (LINKEDIN) ---
  async generateProfileSummary(userId) {
    const data = await this.getUserCompleteData(userId);
    const skillsList = data.skills.map(s => s.name).join(', ');

    const prompt = `Rédige un résumé de profil LinkedIn (environ 3-4 lignes) pour un ${data.profile?.professionalTitle || 'professionnel'}.
    Compétences clés à inclure : ${skillsList}.
    Le ton doit être moderne, accrocheur et tourné vers les résultats.`;
    
    const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
    });
    return response.choices[0].message.content;
  }

  // --- 5. SUGGESTIONS D'AMÉLIORATION LIBRES ---
  async suggestImprovements(text) {
    const prompt = `Analyse ce texte de CV ou de motivation et donne 3 conseils précis et constructifs pour l'améliorer : 
    "${text}"`;

    const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
    });
    return response.choices[0].message.content;
  }
}

module.exports = new AIService();