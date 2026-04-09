class AIService {
  async callAI(prompt) {
    // Version simple qui retourne une réponse simulée
    // Cela permet de tester l'application sans API IA réelle
    return `[RÉPONSE GÉNÉRÉE PAR L'IA]\n\n${prompt}\n\n---\nCette réponse a été générée automatiquement. Pour utiliser une vraie IA, configurez l'API Gemini ou OpenAI.`;
  }
  
  async improveExperience(experience) {
    const prompt = `Voici une version améliorée de votre expérience professionnelle :

Poste: ${experience.position}
Entreprise: ${experience.company}

Description originale: ${experience.description}

Version améliorée:
${experience.position} chez ${experience.company} - ${experience.description}

Ajoutez des réalisations quantifiables et des verbes d'action pour plus d'impact.`;
    
    return await this.callAI(prompt);
  }
  
  async generateProfileSummary(profile, experiences, skills) {
    const expList = experiences.slice(0, 3).map(e => `- ${e.position} chez ${e.company}`).join('\n');
    const skillList = skills.map(s => s.name).join(', ');
    
    const prompt = `Résumé professionnel pour ${profile?.professionalTitle || 'candidat'} :

Expériences:
${expList}

Compétences: ${skillList}

Résumé généré: Professionnel dynamique avec ${experiences.length} années d'expérience dans le domaine. Compétences clés: ${skillList}. Motivé par les défis et l'innovation.`;
    
    return await this.callAI(prompt);
  }
  
  async generateCoverLetter(user, profile, experiences, jobOffer) {
    const prompt = `Lettre de motivation pour ${user.firstName} ${user.lastName}

Poste visé: ${jobOffer.title} chez ${jobOffer.company}

Objet: Candidature pour le poste de ${jobOffer.title}

Madame, Monsieur,

Actuellement à la recherche d'un nouveau défi professionnel, je me permets de vous adresser ma candidature pour le poste de ${jobOffer.title} au sein de votre entreprise ${jobOffer.company}.

Mon parcours m'a permis d'acquérir des compétences solides qui correspondent à votre offre. Je serais ravi de vous rencontrer pour échanger davantage sur ma motivation et mes qualifications.

Dans l'attente de votre retour, je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

${user.firstName} ${user.lastName}`;
    
    return await this.callAI(prompt);
  }
  
  async generateEmail(user, jobOffer) {
    const prompt = `Email de candidature:

Objet: Candidature - Poste de ${jobOffer.title}

Bonjour,

Je me permets de vous adresser ma candidature pour le poste de ${jobOffer.title} au sein de votre entreprise ${jobOffer.company}.

Vous trouverez ci-joint mon CV et ma lettre de motivation. Je reste à votre disposition pour un éventuel entretien.

Cordialement,
${user.firstName} ${user.lastName}`;
    
    return await this.callAI(prompt);
  }
  
  async suggestImprovements(text) {
    const prompt = `Suggestions d'amélioration pour votre texte:

Texte original: ${text.substring(0, 200)}...

Suggestions:
1. Ajoutez plus de détails quantifiables
2. Utilisez des verbes d'action plus percutants
3. Structurez votre texte en paragraphes courts
4. Mettez en avant vos réalisations clés
5. Adaptez le contenu au poste visé

Exemple de reformulation: [Version améliorée du texte]`;
    
    return await this.callAI(prompt);
  }
}

module.exports = new AIService();