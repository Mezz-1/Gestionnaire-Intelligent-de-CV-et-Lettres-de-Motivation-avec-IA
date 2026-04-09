const Profile = require('../models/Profile');
const Experience = require('../models/Experience');
const Education = require('../models/Education');
const Skill = require('../models/Skill');
const Language = require('../models/Language');
const JobOffer = require('../models/JobOffer');  
const User = require('../models/User');     

class AIService {
  
  // ==================== RÉCUPÉRATION DES DONNÉES COMPLÈTES ====================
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

  // ==================== AMÉLIORATION D'EXPÉRIENCE ====================
  async improveExperience(experience) {
    const { position, company, description, skills } = experience;
    
    // Analyse de la description
    const hasNumbers = /\d+/.test(description);
    const hasResults = /(augment[ée]|réduit|optimis[ée]|amélior[ée]|génér[ée]|cré[ée])/i.test(description);
    const wordCount = description.split(/\s+/).length;
    
    let improved = `✨ **VERSION OPTIMISÉE** ✨\n\n`;
    improved += `**${position}** | ${company}\n\n`;
    
    // Génération d'une version améliorée
    if (wordCount < 30) {
      improved += `📌 **Description enrichie :**\n`;
      improved += `• En tant que ${position} chez ${company}, j'étais responsable des opérations clés et de la coordination d'équipes pluridisciplinaires.\n`;
      improved += `• J'ai contribué à l'optimisation des processus internes, générant des gains d'efficacité significatifs.\n`;
      improved += `• J'ai développé des solutions innovantes répondant aux besoins stratégiques de l'entreprise.\n\n`;
    } else {
      improved += `📌 **Description actuelle optimisée :**\n${description}\n\n`;
    }
    
    improved += `📈 **RÉALISATIONS CLÉS À AJOUTER :**\n`;
    if (!hasNumbers) improved += `• 🔢 Ajoutez des résultats quantifiables (ex: +25% de performance, 15% de réduction des coûts)\n`;
    if (!hasResults) improved += `• 🎯 Mettez en avant l'impact de vos actions (ex: "ce qui a permis d'augmenter la satisfaction client de 30%")\n`;
    improved += `• 💪 Utilisez des verbes d'action percutants : piloté, dirigé, conçu, implémenté, optimisé, transformé\n`;
    improved += `• 🏆 Mentionnez les reconnaissances ou succès notables\n`;
    
    if (skills && skills.length > 0) {
      improved += `\n🔧 **COMPÉTENCES MISES EN AVANT :**\n`;
      skills.slice(0, 5).forEach(skill => {
        improved += `• ${skill}\n`;
      });
    }
    
    improved += `\n📝 **EXEMPLE DE DESCRIPTION PROFESSIONNELLE :**\n`;
    improved += `"En tant que ${position} chez ${company}, j'ai ${this.getActionVerb()} `;
    improved += `les processus opérationnels, ce qui a permis une ${this.getResultPhrase()}. `;
    improved += `J'ai également ${this.getActionVerb()} une équipe de collaborateurs pour atteindre des objectifs ambitieux."`;
    
    return improved;
  }

  // ==================== GÉNÉRATION DE RÉSUMÉ DE PROFIL AVEC DONNÉES CV ====================
  async generateProfileSummary(userId) {
    const { profile, experiences, educations, skills, languages } = await this.getUserCompleteData(userId);
    
    const professionalTitle = profile?.professionalTitle || 'Professionnel passionné';
    const existingSummary = profile?.summary || '';
    
    // Analyse du parcours
    const totalExperience = experiences.length;
    const totalEducation = educations.length;
    const totalSkills = skills.length;
    const topSkills = skills.slice(0, 6).map(s => s.name).join(', ');
    const topExperiences = experiences.slice(0, 2).map(e => 
      `${e.position} chez ${e.company}${e.current ? ' (poste actuel)' : ''}`
    ).join(' puis ');
    
    const highestDegree = educations[0]?.degree || '';
    const field = educations[0]?.field || '';
    
    // Génération d'un résumé professionnel sur mesure
    let generatedSummary = '';
    
    if (existingSummary && existingSummary.length > 50) {
      generatedSummary = existingSummary;
    } else {
      // Introduction percutante
      generatedSummary = `🎯 **PROFIL PROFESSIONNEL**\n\n`;
      generatedSummary += `${professionalTitle} `;
      
      if (totalExperience > 0) {
        generatedSummary += `avec ${totalExperience} année(s) d'expérience en ${topExperiences}. `;
      }
      
      if (highestDegree) {
        generatedSummary += `Titulaire d'un ${highestDegree}${field ? ` en ${field}` : ''}. `;
      }
      
      generatedSummary += `\n\n✨ **POINTS FORTS :**\n`;
      
      // Compétences clés
      if (totalSkills > 0) {
        generatedSummary += `• **Compétences techniques :** ${topSkills}\n`;
      }
      
      // Soft skills
      generatedSummary += `• **Soft skills :** Rigueur, autonomie, créativité, esprit d'équipe, adaptabilité\n`;
      
      // Langues
      const userLanguages = languages.map(l => `${l.name} (${l.level})`).join(', ');
      if (userLanguages) {
        generatedSummary += `• **Langues :** ${userLanguages}\n`;
      }
      
      // Objectif professionnel
      generatedSummary += `\n🎯 **OBJECTIF :** Mettre mes compétences et mon expertise au service d'une entreprise innovante où je pourrai contribuer activement au développement et à la réussite des projets stratégiques.\n`;
    }
    
    // Conseils d'optimisation personnalisés
    generatedSummary += `\n---\n💡 **CONSEILS D'OPTIMISATION :**\n`;
    
    if (totalSkills < 5) {
      generatedSummary += `• Ajoutez plus de compétences pour enrichir votre profil (techniques et relationnelles)\n`;
    }
    if (totalExperience < 2) {
      generatedSummary += `• Mettez en avant vos projets personnels et stages si vous débutez\n`;
    }
    generatedSummary += `• Adaptez ce résumé à chaque candidature en incluant les mots-clés de l'offre\n`;
    generatedSummary += `• Restez concis : 3-4 phrases maximum pour capter l'attention du recruteur\n`;
    
    return generatedSummary;
  }

  // ==================== GÉNÉRATION DE LETTRE DE MOTIVATION ULTRA PRO ====================
  async generateCoverLetter(userId, jobOfferId) {
    const { profile, experiences, educations, skills } = await this.getUserCompleteData(userId);
    const jobOffer = await JobOffer.findById(jobOfferId);
    
    if (!jobOffer) {
      return this.generateFallbackLetter(userId);
    }
    
    const { firstName, lastName } = await User.findById(userId);
    const { title, company, description, requirements } = jobOffer;
    
    // Analyse des compétences requises vs possédées
    const requiredSkills = this.extractKeySkills(description + ' ' + (requirements || ''));
    const matchingSkills = skills.filter(s => 
      requiredSkills.some(rs => rs.toLowerCase().includes(s.name.toLowerCase()))
    );
    
    // Sélection des expériences pertinentes
    const relevantExperiences = experiences.filter(exp => {
      const expText = `${exp.position} ${exp.company} ${exp.description}`.toLowerCase();
      return requiredSkills.some(skill => expText.includes(skill.toLowerCase()));
    });
    
    const topExperiences = relevantExperiences.length > 0 ? relevantExperiences : experiences.slice(0, 2);
    
    // Génération de la lettre
    let letter = `📧 **${firstName} ${lastName}**\n`;
    letter += `Tél : ${profile?.phone || '[Votre téléphone]'} | Email : ${profile?.email || '[Votre email]'}\n`;
    letter += `LinkedIn : ${profile?.linkedin || '[Votre LinkedIn]'}\n\n`;
    
    letter += `**À :** Service Recrutement - ${company}\n`;
    letter += `**Objet :** Candidature pour le poste de ${title}\n\n`;
    
    letter += `**Madame, Monsieur,**\n\n`;
    
    // Introduction personnalisée
    letter += `${this.getPersonalizedIntro(profile?.professionalTitle, title, company)}\n\n`;
    
    // Parcours et expériences
    letter += `**🎓 MON PARCOURS :**\n\n`;
    if (topExperiences.length > 0) {
      topExperiences.forEach(exp => {
        letter += `**${exp.position}** | ${exp.company} (${exp.startDate.getFullYear()} - ${exp.current ? 'aujourd\'hui' : exp.endDate?.getFullYear() || 'aujourd\'hui'})\n`;
        letter += `${exp.description.substring(0, 150)}...\n\n`;
      });
    } else {
      letter += `Je suis actuellement en formation et je souhaite mettre mon énergie et ma motivation au service de ${company}.\n\n`;
    }
    
    // Formations
    if (educations.length > 0) {
      letter += `**📚 FORMATIONS :**\n\n`;
      educations.slice(0, 2).forEach(edu => {
        letter += `• ${edu.degree} - ${edu.institution}\n`;
      });
      letter += `\n`;
    }
    
    // Compétences et valeurs ajoutées
    letter += `**💎 CE QUE JE PEUX VOUS APPORTER :**\n\n`;
    
    if (matchingSkills.length > 0) {
      letter += `• **Maîtrise de compétences clés :** ${matchingSkills.slice(0, 3).map(s => s.name).join(', ')}\n`;
    }
    letter += `• **Rigueur et organisation :** Capacité à gérer des projets complexes et à respecter les délais\n`;
    letter += `• **Créativité et innovation :** Proposition de solutions originales adaptées aux défis\n`;
    letter += `• **Adaptabilité :** Rapidité d'apprentissage et aisance avec les nouvelles technologies\n\n`;
    
    // Motivation pour l'entreprise
    letter += `**🏢 POURQUOI ${company.toUpperCase()} ?**\n\n`;
    letter += `${this.getCompanyMotivation(company, title)}\n\n`;
    
    // Conclusion
    letter += `**📅 DISPONIBILITÉ :** Immédiate\n\n`;
    letter += `Je serais ravi(e) de vous rencontrer pour échanger sur ma motivation et la manière dont je peux contribuer à vos projets. Je me tiens à votre disposition pour un entretien à votre convenance.\n\n`;
    
    letter += `**Dans l'attente de votre retour, je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.**\n\n`;
    letter += `**${firstName} ${lastName}**\n`;
    
    // Conseils finaux
    letter += `\n---\n💡 **CONSEILS POUR OPTIMISER CETTE LETTRE :**\n`;
    letter += `• Ajoutez une phrase spécifique sur un projet récent de l'entreprise\n`;
    letter += `• Mentionnez une valeur de l'entreprise qui vous correspond\n`;
    letter += `• Relisez-vous attentivement avant envoi\n`;
    
    return letter;
  }

  // ==================== GÉNÉRATION D'EMAIL PROFESSIONNEL ====================
  async generateEmail(userId, jobOfferId) {
    const user = await User.findById(userId);
    const jobOffer = await JobOffer.findById(jobOfferId);
    
    if (!jobOffer) {
      return this.generateFallbackEmail(user);
    }
    
    const { firstName, lastName } = user;
    const { title, company } = jobOffer;
    
    let email = `📧 **EMAIL DE CANDIDATURE**\n\n`;
    email += `**À :** recrutement@${company.toLowerCase().replace(/\s/g, '')}.com\n`;
    email += `**Objet :** Candidature pour le poste de ${title} - ${firstName} ${lastName}\n\n`;
    email += `---\n\n`;
    email += `Bonjour,\n\n`;
    email += `Je me permets de vous adresser ma candidature pour le poste de **${title}** au sein de **${company}**.\n\n`;
    email += `Fort(e) de mon parcours et de mes compétences, je suis convaincu(e) de pouvoir contribuer efficacement au développement de vos projets.\n\n`;
    email += `**📎 Pièces jointes :**\n`;
    email += `• Curriculum Vitae\n`;
    email += `• Lettre de motivation\n\n`;
    email += `Je reste à votre disposition pour un éventuel entretien. Dans l'attente de votre retour, je vous souhaite une excellente journée.\n\n`;
    email += `Cordialement,\n\n`;
    email += `**${firstName} ${lastName}**\n`;
    email += `Tél : [Votre numéro]\n`;
    email += `Email : [Votre email]\n`;
    email += `LinkedIn : [Votre profil]\n\n`;
    email += `---\n💡 **CONSEIL :** Pensez à personnaliser l'objet et à ajouter le nom du recruteur si vous le connaissez.`;
    
    return email;
  }

  // ==================== SUGGESTIONS D'AMÉLIORATION AVANCÉES ====================
  async suggestImprovements(text) {
    const suggestions = [];
    const analysis = this.analyzeText(text);
    
    suggestions.push(`📊 **ANALYSE DE VOTRE TEXTE**\n`);
    suggestions.push(`Longueur : ${analysis.wordCount} mots | Phrases : ${analysis.sentenceCount} | Paragraphes : ${analysis.paragraphCount}\n`);
    
    // Analyse détaillée
    if (!analysis.hasNumbers) {
      suggestions.push(`🔢 **AJOUTEZ DES CHIFFRES** (${analysis.priority})`);
      suggestions.push(`Les recruteurs sont sensibles aux résultats quantifiables. Exemples :`);
      suggestions.push(`  • "Augmentation des ventes de 25% en 6 mois"`);
      suggestions.push(`  • "Gestion d'une équipe de 12 personnes"`);
      suggestions.push(`  • "Réduction des coûts de 15%"`);
      suggestions.push(`  • "Traitement de 200 dossiers par mois"\n`);
    }
    
    if (!analysis.hasActionVerbs) {
      suggestions.push(`⚡ **VERBES D'ACTION** (${analysis.priority})`);
      suggestions.push(`Remplacez les verbes passifs par des verbes d'action percutants :`);
      suggestions.push(`  • "J'ai développé" → "J'ai conçu et déployé"`);
      suggestions.push(`  • "J'étais responsable" → "J'ai piloté"`);
      suggestions.push(`  • "J'ai participé" → "J'ai coordonné"`);
      suggestions.push(`  • "J'ai fait" → "J'ai réalisé, optimisé, transformé"\n`);
    }
    
    if (!analysis.hasSoftSkills) {
      suggestions.push(`🤝 **SOFT SKILLS** (${analysis.priority})`);
      suggestions.push(`Ajoutez des qualités humaines qui font la différence :`);
      suggestions.push(`  • Leadership et gestion d'équipe`);
      suggestions.push(`  • Créativité et innovation`);
      suggestions.push(`  • Rigueur et organisation`);
      suggestions.push(`  • Adaptabilité et flexibilité\n`);
    }
    
    if (!analysis.hasPersonalization) {
      suggestions.push(`🎯 **PERSONNALISATION** (${analysis.priority})`);
      suggestions.push(`Montrez que vous connaissez l'entreprise :`);
      suggestions.push(`  • Mentionnez un projet récent de l'entreprise`);
      suggestions.push(`  • Faites référence à ses valeurs`);
      suggestions.push(`  • Expliquez pourquoi vous voulez travailler chez EUX\n`);
    }
    
    if (analysis.wordCount > 500) {
      suggestions.push(`✂️ **CONCISION** (Haute priorité)`);
      suggestions.push(`Votre texte est trop long (${analysis.wordCount} mots). Synthétisez :`);
      suggestions.push(`  • Supprimez les redondances`);
      suggestions.push(`  • Allez droit au but`);
      suggestions.push(`  • Une idée = une phrase\n`);
    }
    
    if (analysis.wordCount < 100) {
      suggestions.push(`📝 **DÉVELOPPEMENT** (Haute priorité)`);
      suggestions.push(`Votre texte est trop court (${analysis.wordCount} mots). Ajoutez :`);
      suggestions.push(`  • Plus de détails sur vos réalisations`);
      suggestions.push(`  • Des exemples concrets`);
      suggestions.push(`  • Des résultats mesurables\n`);
    }
    
    if (!analysis.hasStructure) {
      suggestions.push(`📋 **STRUCTURE** (Moyenne priorité)`);
      suggestions.push(`Aérez votre texte pour une meilleure lisibilité :`);
      suggestions.push(`  • Utilisez des paragraphes courts (3-4 lignes)`);
      suggestions.push(`  • Ajoutez des intertitres`);
      suggestions.push(`  • Utilisez des listes à puces\n`);
    }
    
    // Exemple d'amélioration
    suggestions.push(`✨ **EXEMPLE D'AMÉLIORATION**\n`);
    suggestions.push(`**Original :** "${text.substring(0, 100)}..."`);
    suggestions.push(`**Amélioré :** ${this.getExampleImprovement(text)}\n`);
    
    // Check-list finale
    suggestions.push(`✅ **CHECK-LIST FINALE**\n`);
    suggestions.push(`□ Correction orthographique (utilisez un correcteur)`);
    suggestions.push(`□ Format professionnel (police, espacement)`);
    suggestions.push(`□ Adapté au poste et à l'entreprise`);
    suggestions.push(`□ Fautes d'orthographe éliminées`);
    suggestions.push(`□ Fichier en PDF pour l'envoi`);
    
    return suggestions.join('\n');
  }

  // ==================== FONCTIONS UTILITAIRES PRIVÉES ====================
  
  analyzeText(text) {
    const wordCount = text.split(/\s+/).length;
    const sentenceCount = text.split(/[.!?]+/).length;
    const paragraphCount = text.split(/\n\s*\n/).length;
    
    return {
      wordCount,
      sentenceCount,
      paragraphCount,
      hasNumbers: /\d+/.test(text),
      hasActionVerbs: /(cré[ée]|développ[ée]|optimis[ée]|pilot[ée]|dirig[ée]|anim[ée]|coordonn[ée]|implément[ée]|conçu|réalis[ée]|transform[ée]|déploy[ée])/i.test(text),
      hasSoftSkills: /(rigueur|autonomie|créativité|leadership|communication|adaptabilité|team|équipe)/i.test(text),
      hasPersonalization: /(entreprise|société|votre|vous|candidature)/i.test(text),
      hasStructure: text.includes('\n') || text.includes('•') || text.includes('-'),
      priority: wordCount > 300 || wordCount < 100 ? 'Haute priorité' : 'Priorité moyenne'
    };
  }
  
  extractKeySkills(text) {
    const skillsList = [
      'gestion de projet', 'management', 'communication', 'analyse de données',
      'marketing digital', 'vente', 'développement web', 'informatique',
      'relation client', 'négociation', 'organisation', 'planification',
      'leadership', 'team management', 'agile', 'scrum', 'python', 'javascript'
    ];
    
    const found = [];
    const lowerText = text.toLowerCase();
    for (const skill of skillsList) {
      if (lowerText.includes(skill)) {
        found.push(skill);
      }
    }
    return found.slice(0, 5);
  }
  
  getActionVerb() {
    const verbs = ['optimisé', 'transformé', 'révolutionné', 'modernisé', 'repensé', 'restructuré', 'dynamisé'];
    return verbs[Math.floor(Math.random() * verbs.length)];
  }
  
  getResultPhrase() {
    const results = [
      'une augmentation de 25% de la productivité',
      'une réduction des délais de 30%',
      'une amélioration de la satisfaction client',
      'des économies substantielles',
      'une meilleure efficacité opérationnelle'
    ];
    return results[Math.floor(Math.random() * results.length)];
  }
  
  getPersonalizedIntro(professionalTitle, jobTitle, company) {
    const intros = [
      `En tant que ${professionalTitle || 'jeune professionnel dynamique'}, votre offre de ${jobTitle} a retenu toute mon attention. Je suis convaincu que mon parcours et mes compétences correspondent parfaitement aux exigences de ce poste au sein de ${company}.`,
      `Passionné par le domaine depuis plusieurs années, je souhaite aujourd'hui mettre mon expertise au service de ${company} en tant que ${jobTitle}. Votre entreprise m'attire particulièrement par son dynamisme et son innovation.`,
      `Je vous adresse ma candidature avec un vif intérêt pour le poste de ${jobTitle}. ${company} représente pour moi une opportunité unique de développer mes compétences tout en contribuant à vos projets ambitieux.`
    ];
    return intros[Math.floor(Math.random() * intros.length)];
  }
  
  getCompanyMotivation(company, jobTitle) {
    const motivations = [
      `${company} est reconnue pour son excellence et son innovation dans le secteur. Rejoindre vos équipes serait une formidable opportunité de participer à des projets d'envergure.`,
      `Je suis particulièrement impressionné par les réalisations de ${company} et je souhaite contribuer à votre succès en tant que ${jobTitle}.`,
      `L'opportunité de travailler pour ${company} me motive profondément. Vos valeurs d'excellence et d'innovation résonnent parfaitement avec mes aspirations professionnelles.`
    ];
    return motivations[Math.floor(Math.random() * motivations.length)];
  }
  
  getExampleImprovement(text) {
    // Améliorer l'exemple avec des verbes d'action et des résultats
    const originalStart = text.substring(0, 80);
    
 // Ensure the variable exists and is a string
    let improved = originalStart || ""; 

    improved = improved.replace(/j'étais responsable de/g, "j'ai piloté");
    improved = improved.replace(/j'ai fait/g, "j'ai réalisé");
    improved = improved.replace(/participer/g, "contribuer activement");
    
    improved += ` [AJOUTEZ : résultats chiffrés, ex: "+25% de performance", "réduction des délais de 30%"]`;
    
    return improved;
  }
  
  async generateFallbackLetter(userId) {
    const user = await User.findById(userId);
    return `📧 LETTRE DE MOTIVATION GÉNÉRIQUE\n\nMadame, Monsieur,\n\nJe me permets de vous adresser ma candidature. Mon parcours et mes compétences correspondent à vos attentes.\n\nJe serais ravi de vous rencontrer pour échanger.\n\nCordialement,\n${user?.firstName || ''} ${user?.lastName || ''}`;
  }
  
  async generateFallbackEmail(user) {
    return `📧 Email de candidature\n\nObjet: Candidature\n\nBonjour,\n\nJe vous adresse ma candidature. CV et lettre en pièces jointes.\n\nCordialement,\n${user?.firstName || ''} ${user?.lastName || ''}`;
  }
}

module.exports = new AIService();