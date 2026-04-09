const fs = require('fs');

class CVParserService {
  
  async parsePDF(filePath) {
    // Essayer plusieurs méthodes
    const methods = [
      this.tryPdf2Json,
      this.tryPdfParse,
      this.tryExtractWithFallback
    ];
    
    for (const method of methods) {
      try {
        const result = await method(filePath);
        if (result && result.length > 100) {
          return result;
        }
      } catch (e) {
        console.log('Method failed:', e.message);
      }
    }
    
    throw new Error('Aucune méthode d\'extraction PDF n\'a fonctionné');
  }
  
  async tryPdf2Json(filePath) {
    try {
      const PDFParser = require('pdf2json');
      const parser = new PDFParser();
      
      return new Promise((resolve, reject) => {
        parser.on('pdfParser_dataReady', () => {
          const text = parser.getRawTextContent();
          if (text && text.length > 50) {
            resolve(text);
          } else {
            reject(new Error('Texte vide'));
          }
        });
        parser.on('pdfParser_dataError', reject);
        parser.loadPDF(filePath);
      });
    } catch (e) {
      throw e;
    }
  }
  
  async tryPdfParse(filePath) {
    try {
      const pdfParse = require('pdf-parse');
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      return data.text;
    } catch (e) {
      throw e;
    }
  }
  
  async tryExtractWithFallback(filePath) {
    // Dernier recours : retourner un message
    return "EXTRACTION_ECHOUEE";
  }
  
  async parseDOCX(filePath) {
    try {
      const mammoth = require('mammoth');
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value;
    } catch (error) {
      throw new Error('Impossible de lire le DOCX');
    }
  }
  
  async parseTXT(filePath) {
    return fs.readFileSync(filePath, 'utf8');
  }
  
  async parseCV(filePath, mimetype) {
    if (mimetype === 'application/pdf') {
      return await this.parsePDF(filePath);
    } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      return await this.parseDOCX(filePath);
    } else if (mimetype === 'text/plain') {
      return await this.parseTXT(filePath);
    } else {
      throw new Error('Format non supporté');
    }
  }
  
  // ==================== MÉTHODES D'EXTRACTION ====================
  
  extractEmail(text) {
    const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    return match ? match[0] : '';
  }
  
  extractPhone(text) {
    const match = text.match(/(\+33|0)[1-9](\s?\d{2}){4}/);
    return match ? match[0] : '';
  }
  
  extractName(text) {
    const lines = text.split('\n').slice(0, 10);
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.length > 2 && trimmed.length < 40 && 
          !trimmed.includes('@') && !trimmed.includes('CV')) {
        return trimmed;
      }
    }
    return '';
  }
  
  extractSkills(text) {
    const skills = ['JavaScript', 'Python', 'React', 'Node.js', 'HTML', 'CSS', 
                    'MongoDB', 'Git', 'Docker', 'AWS', 'TypeScript', 'Java'];
    const found = [];
    const lowerText = text.toLowerCase();
    for (const skill of skills) {
      if (lowerText.includes(skill.toLowerCase())) {
        found.push(skill);
      }
    }
    return found;
  }
  
  extractExperiences(text) {
    const experiences = [];
    const lines = text.split('\n');
    let current = null;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.match(/\d{4}\s*[-–]\s*\d{4}/)) {
        if (current) experiences.push(current);
        current = {
          position: lines[i-1]?.trim() || 'Expérience',
          company: line.replace(/\d{4}\s*[-–]\s*\d{4}/, '').trim(),
          startDate: line.match(/\d{4}/)?.[0],
          endDate: line.match(/\d{4}/)?.[1],
          current: false,
          description: ''
        };
      } else if (current && line.length > 20) {
        current.description += line + ' ';
      }
    }
    if (current) experiences.push(current);
    return experiences.slice(0, 3);
  }
  
  extractEducations(text) {
    const educations = [];
    const keywords = ['Master', 'Bachelor', 'Licence', 'BTS', 'DUT'];
    const lines = text.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      for (const keyword of keywords) {
        if (lines[i].includes(keyword)) {
          educations.push({
            institution: lines[i],
            degree: keyword,
            startDate: '',
            endDate: '',
            description: lines[i+1] || ''
          });
          break;
        }
      }
    }
    return educations.slice(0, 3);
  }
  
  extractLanguages(text) {
    const languages = [];
    const langList = ['Français', 'Anglais', 'Espagnol', 'Allemand'];
    for (const lang of langList) {
      if (text.includes(lang)) {
        languages.push({ name: lang, level: 'B1' });
      }
    }
    return languages;
  }
}

module.exports = new CVParserService();