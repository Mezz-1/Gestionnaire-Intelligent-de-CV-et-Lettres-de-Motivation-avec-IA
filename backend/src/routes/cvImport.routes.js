const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const cvParser = require('../services/cvParser.service');
const Experience = require('../models/Experience');
const Education = require('../models/Education');
const Skill = require('../models/Skill');
const Language = require('../models/Language');
const Profile = require('../models/Profile');

// Configuration multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'cv-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Format non supporté. Utilisez PDF, DOCX ou TXT'));
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

// Route d'import
router.post('/import-cv', upload.single('cvFile'), async (req, res) => {
  let filePath = null;
  
  try {
    console.log('=== IMPORT CV STARTED ===');
    
    if (!req.file) {
      return res.status(400).json({ message: 'Aucun fichier fourni' });
    }
    
    filePath = req.file.path;
    console.log('File saved:', filePath);
    console.log('Mimetype:', req.file.mimetype);
    
    // Extraire le texte
    const cvText = await cvParser.parseCV(filePath, req.file.mimetype);
    console.log('Text extracted, length:', cvText?.length);
    
    if (!cvText || cvText.length < 50) {
      // Nettoyer le fichier
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      return res.status(400).json({ 
        message: 'Impossible d\'extraire le texte. Utilisez l\'option "Coller manuellement".',
        suggestion: 'manual'
      });
    }
    
    const userId = req.user._id;
    console.log('User ID:', userId);
    
    // Extraire les données
    const email = cvParser.extractEmail(cvText);
    const phone = cvParser.extractPhone(cvText);
    const name = cvParser.extractName(cvText);
    const skills = cvParser.extractSkills(cvText);
    const experiences = cvParser.extractExperiences(cvText);
    const educations = cvParser.extractEducations(cvText);
    const languages = cvParser.extractLanguages(cvText);
    
    console.log('Extracted:', { 
      email, phone, name, 
      skillsCount: skills.length, 
      experiencesCount: experiences.length,
      educationsCount: educations.length 
    });
    
    // Sauvegarder les compétences
    for (const skillName of skills) {
      const existing = await Skill.findOne({ userId, name: skillName });
      if (!existing) {
        await Skill.create({ userId, name: skillName, level: 'Intermédiaire' });
      }
    }
    
    // Sauvegarder les expériences
    for (const exp of experiences) {
      await Experience.create({
        userId,
        position: exp.position.substring(0, 100),
        company: exp.company.substring(0, 100),
        startDate: exp.startDate ? new Date(parseInt(exp.startDate), 0, 1) : new Date(),
        endDate: exp.endDate && !exp.current ? new Date(parseInt(exp.endDate), 0, 1) : null,
        current: exp.current || false,
        description: exp.description.substring(0, 500) || 'Description à compléter',
        skills: skills.slice(0, 5)
      });
    }
    
    // Sauvegarder les formations
    for (const edu of educations) {
      await Education.create({
        userId,
        institution: edu.institution.substring(0, 150),
        degree: edu.degree,
        startDate: new Date(),
        description: edu.description
      });
    }
    
    // Sauvegarder les langues
    for (const lang of languages) {
      const existing = await Language.findOne({ userId, name: lang.name });
      if (!existing) {
        await Language.create({ userId, name: lang.name, level: lang.level });
      }
    }
    
    // Mettre à jour le profil
    await Profile.findOneAndUpdate(
      { userId },
      { 
        professionalTitle: name || 'Candidat',
        phone: phone || '',
        summary: cvText.substring(0, 500)
      },
      { upsert: true }
    );
    
    // Nettoyer le fichier
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    console.log('=== IMPORT CV SUCCESS ===');
    
    res.json({
      success: true,
      message: 'CV importé avec succès !',
      data: {
        name: name || 'Non détecté',
        email: email || 'Non détecté',
        phone: phone || 'Non détecté',
        skillsCount: skills.length,
        experiencesCount: experiences.length,
        educationsCount: educations.length,
        languagesCount: languages.length,
        skills: skills.slice(0, 10),
        experiences: experiences.slice(0, 3),
        educations: educations.slice(0, 3)
      }
    });
    
  } catch (error) {
    console.error('Import error:', error);
    
    // Nettoyer le fichier
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    res.status(500).json({ 
      message: 'Erreur lors de l\'import: ' + error.message,
      suggestion: 'Essayez l\'option "Coller manuellement"'
    });
  }
});

// Route pour l'import manuel
router.post('/import-manual', async (req, res) => {
  try {
    const { cvText } = req.body;
    
    if (!cvText || cvText.length < 50) {
      return res.status(400).json({ message: 'Texte trop court (minimum 50 caractères)' });
    }
    
    const userId = req.user._id;
    
    // Extraire les données
    const email = cvParser.extractEmail(cvText);
    const phone = cvParser.extractPhone(cvText);
    const name = cvParser.extractName(cvText);
    const skills = cvParser.extractSkills(cvText);
    const experiences = cvParser.extractExperiences(cvText);
    const educations = cvParser.extractEducations(cvText);
    const languages = cvParser.extractLanguages(cvText);
    
    // Sauvegarder (même code que ci-dessus)
    for (const skillName of skills) {
      const existing = await Skill.findOne({ userId, name: skillName });
      if (!existing) {
        await Skill.create({ userId, name: skillName, level: 'Intermédiaire' });
      }
    }
    
    for (const exp of experiences) {
      await Experience.create({
        userId,
        position: exp.position.substring(0, 100),
        company: exp.company.substring(0, 100),
        startDate: exp.startDate ? new Date(parseInt(exp.startDate), 0, 1) : new Date(),
        endDate: exp.endDate && !exp.current ? new Date(parseInt(exp.endDate), 0, 1) : null,
        current: exp.current || false,
        description: exp.description.substring(0, 500) || 'Description à compléter',
        skills: skills.slice(0, 5)
      });
    }
    
    for (const edu of educations) {
      await Education.create({
        userId,
        institution: edu.institution.substring(0, 150),
        degree: edu.degree,
        startDate: new Date(),
        description: edu.description
      });
    }
    
    for (const lang of languages) {
      const existing = await Language.findOne({ userId, name: lang.name });
      if (!existing) {
        await Language.create({ userId, name: lang.name, level: lang.level });
      }
    }
    
    await Profile.findOneAndUpdate(
      { userId },
      { professionalTitle: name || 'Candidat', phone: phone || '', summary: cvText.substring(0, 500) },
      { upsert: true }
    );
    
    res.json({
      success: true,
      message: 'CV importé avec succès !',
      data: {
        skillsCount: skills.length,
        experiencesCount: experiences.length,
        educationsCount: educations.length,
        languagesCount: languages.length
      }
    });
    
  } catch (error) {
    console.error('Manual import error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;