import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const ici = fileURLToPath(new URL('.', import.meta.url));
const racine = ici + '../../../../';
const ota = readFileSync(racine + 'docs/livres-blancs/clients-ota/clients-ota-impression.html', 'utf8').split('\n');
const logo = ota.find((l) => l.includes('data:image/webp')).match(/src="[^"]+"/)[0];
const cssOta = ota.slice(9, 156).join('\n')
  .replace('Version impression A4 du guide du client OTA', 'Version impression A4 du guide des campagnes')
  .replace('content: "Le guide du client OTA"', 'content: "Remplir l\'hôtel toute l\'année"');
// Lien de rendez-vous : le même que la page de capture, lu dans src/data/upsell-links.ts (un seul endroit à changer).
const rdv = readFileSync(racine + 'src/data/upsell-links.ts', 'utf8').match(/LEMCAL_DEMO_URL_CAMPAGNES = '([^']+)'/)[1];
const insec = (s) => s.replace(/(\d) (?=\d{3}\b)/g, '$1 ').replace(/(\d) (€|%)/g, '$1 $2').replace(/× /g, '× ')
  .replace(/ ([?!;:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const corps = insec(readFileSync(ici + 'corps.html', 'utf8')).replace('__LOGO__', logo).replaceAll('__RDV__', rdv);
const titre = "Remplir l'hôtel toute l'année";
const polices = (fam) => `<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fam}&display=swap">`;
const impression = `<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<title>${titre}</title>\n${polices('family=Fraunces:opsz,wght@9..144,400;9..144,600&family=IBM+Plex+Sans:wght@400;500;600&family=Geist+Mono:wght@500;600')}\n<style>\n${cssOta}\n${readFileSync(ici + 'impression-plus.css', 'utf8')}</style>\n</head>\n<body>\n\n${corps}\n</body>\n</html>\n`;
const web = `<title>${titre}</title>\n${polices('family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Instrument+Sans:wght@400;500;600')}\n<style>\n  /* Version web du guide des campagnes. Même texte que la version\n     impression : toute modification de fond se fait dans les deux fichiers. */\n${readFileSync(ici + 'web.css', 'utf8')}</style>\n\n${corps}`;
const sortie = racine + 'docs/livres-blancs/campagnes/';
mkdirSync(sortie, { recursive: true });
writeFileSync(sortie + 'campagnes-impression.html', impression);
writeFileSync(sortie + 'campagnes-web.html', web);
