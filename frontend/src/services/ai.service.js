const OpenAI = require('openai');
const Experience = require('../models/Experience');
const Education = require('../models/Education');
const Skill = require('../models/Skill');
const Language = require('../models/Language');
const Profile = require('../models/Profile');
const JobOffer = require('../models/JobOffer');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

class AIService {
  // 1. Récupère tout le contexte utilisateur pour nourrir l'IA
  async getUserContext(userId) {
    const [profile, experiences, educations, skills, languages] = await Promise.all([
      Profile.findOne({ userId }),
      Experience.find({ userId }).sort({ startDate: -1 }),
      Education.find({ userId }).sort({ startDate: -1 }),
      Skill.find({ userId }),
      Language.find({ userId })
    ]);

    return {
      fullName: `${profile?.firstName || ''} ${profile?.lastName || ''}`,
      title: profile?.professionalTitle || 'Professionnel',
      experiences: experiences.map(e => `${e.position} chez ${e.company}: ${e.description}`).join(' | '),
      skills: skills.map(s => s.name).join(', '),
      education: educations.map(e => `${e.degree} à ${e.school}`).join(' | '),
      languages: languages.map(l => `${l.name} (${l.level})`).join(', ')
    };
  }

  // 2. Amélioration d'une expérience spécifique
  async improveExperience(experienceId) {
    const exp = await Experience.findById(experienceId);
    if (!exp) throw new Error("Expérience introuvable");

    const prompt = `En tant qu'expert en recrutement Tech, réécris cette expérience pour un CV haut de gamme.
    Poste : ${exp.position}
    Entreprise : ${exp.company}
    Description actuelle : ${exp.description}
    
    CONSIGNES : Utilise des verbes d'action, la méthode STAR, et rends le ton percutant.`;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7
    });

    return response.choices[0].message.content;
  }

  // 3. Génération d'un résumé basé sur TOUT le profil
  async generateProfileSummary(userId) {
    const ctx = await this.getUserContext(userId);
    const prompt = `Rédige un résumé professionnel captivant pour : ${ctx.fullName}.
    Profil : ${ctx.title}.
    Compétences : ${ctx.skills}.
    Expériences clés : ${ctx.experiences}.
    
    Rédige 4 lignes percutantes à la première personne pour un profil LinkedIn.`;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }]
    });

    return response.choices[0].message.content;
  }

  // 4. Lettre de motivation ultra-personnalisée (Candidat + Offre)
  async generateCoverLetter(userId, jobOfferId) {
    const [ctx, job] = await Promise.all([
      this.getUserContext(userId),
      JobOffer.findById(jobOfferId)
    ]);

    if (!job) throw new Error("Offre introuvable");

    const prompt = `Rédige une lettre de motivation pour ${ctx.fullName} postulant chez ${job.company} pour le poste de ${job.title}.
    Contexte candidat : Expérimenté en ${ctx.skills}. Parcours : ${ctx.experiences}.
    Détails offre : ${job.description}
    
    Structure : Pourquoi vous ? (l'entreprise), Pourquoi moi ? (mes skills), Pourquoi nous ? (la synergie).`;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }]
    });

    return response.choices[0].message.content;
  }

  // 5. Email de candidature rapide
  async generateEmail(userId, jobOfferId) {
    const [ctx, job] = await Promise.all([
        this.getUserContext(userId),
        JobOffer.findById(jobOfferId)
    ]);

    const prompt = `Rédige un email de candidature court et pro pour ${ctx.fullName} pour le poste de ${job.title} chez ${job.company}.`;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }]
    });

    return response.choices[0].message.content;
  }

  // 6. Analyse de texte libre
  async suggestImprovements(text) {
    const prompt = `Analyse ce texte de motivation et donne 3 points d'amélioration concrets : ${text}`;
    
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }]
    });

    return response.choices[0].message.content;
  }
}

module.exports = new AIService();