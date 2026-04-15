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

  // --- NOUVEAU : GÉNÉRATION CV COMPLET ---
  async generateFullCV(userId) {
    const [userAccount, data] = await Promise.all([
      User.findById(userId),
      this.getUserCompleteData(userId)
    ]);

    const expText = data.experiences.map(e => `- ${e.position} chez ${e.company}: ${e.description}`).join('\n');
    const skillText = data.skills.map(s => s.name).join(', ');
    const eduText = data.educations.map(ed => `- ${ed.degree} à ${ed.school}`).join('\n');

    const prompt = `Génère un CV professionnel complet pour ${userAccount?.firstName} ${userAccount?.lastName}.
    Titre actuel : ${data.profile?.professionalTitle || 'Expert'}
    Profil : ${data.profile?.bio || ''}
    Compétences : ${skillText}
    Expériences : ${expText}
    Éducation : ${eduText}
    
    Formatte avec des titres clairs (PROFIL, COMPÉTENCES, EXPÉRIENCES, ÉDUCATION). Sois percutant.`;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "system", content: "Tu es un expert en design de CV tech." }, { role: "user", content: prompt }],
    });

    return response.choices[0].message.content;
  }

  async improveExperience(experienceId) {
    const experience = await Experience.findById(experienceId);
    if (!experience) throw new Error("Expérience introuvable");
    const prompt = `Améliore cette expérience CV : ${experience.position} chez ${experience.company}. Description : ${experience.description}`;
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
    });
    return response.choices[0].message.content;
  }

  async generateCoverLetter(userId, jobOfferId) {
    const [data, userAccount, jobOffer] = await Promise.all([
      this.getUserCompleteData(userId),
      User.findById(userId),
      JobOffer.findById(jobOfferId)
    ]);
    const prompt = `Rédige une lettre de motivation pour ${userAccount?.firstName} ${userAccount?.lastName} pour le poste de ${jobOffer?.title} chez ${jobOffer?.company}. Utilise ces compétences : ${data.skills.map(s => s.name).join(', ')}`;
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
    });
    return response.choices[0].message.content;
  }

  async generateEmail(userId, jobOfferId) {
    const data = await this.getUserCompleteData(userId);
    const jobOffer = await JobOffer.findById(jobOfferId);
    const prompt = `Rédige un court email de candidature pour ${jobOffer?.title} chez ${jobOffer?.company}.`;
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
    });
    return response.choices[0].message.content;
  }

  async generateProfileSummary(userId) {
    const data = await this.getUserCompleteData(userId);
    const prompt = `Rédige un résumé LinkedIn accrocheur pour un ${data.profile?.professionalTitle}.`;
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
    });
    return response.choices[0].message.content;
  }

  async suggestImprovements(text) {
    const prompt = `Donne 3 conseils d'amélioration pour ce texte de CV : "${text}"`;
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
    });
    return response.choices[0].message.content;
  }
}

module.exports = new AIService();