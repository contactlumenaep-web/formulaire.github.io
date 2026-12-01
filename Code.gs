/**
 * LUMENA — Réception automatique des inscriptions aux packs d'accompagnement
 * ---------------------------------------------------------------------------
 * Ce script reçoit la fiche remplie (PDF + informations) envoyée par les
 * formulaires pack-72h, pack-mensuel et pack-complet, puis, automatiquement :
 *   1. enregistre le PDF dans ton Google Drive (dossier « LUMENA - Inscriptions »)
 *   2. t'envoie par e-mail un REÇU lisible (pack, nom, téléphone, e-mail, projet)
 *      avec le PDF en pièce jointe.
 *
 * INSTALLATION (une seule fois, environ 10 minutes)
 *   1. Va sur https://script.google.com avec le compte Google du Gmail qui
 *      reçoit les inscriptions (contact.lumenaep@gmail.com).
 *   2. « Nouveau projet », efface le code d'exemple, colle tout ce fichier.
 *   3. Clique sur ▶ Exécuter la fonction « testSetup » : autorise l'accès quand
 *      Google le demande. Tu dois recevoir un e-mail de test.
 *   4. « Déployer » > « Nouveau déploiement » > type « Application Web » :
 *        - Exécuter en tant que : Moi
 *        - Qui a accès : Tout le monde
 *      puis « Déployer ». Copie l'URL de l'application Web (elle se termine par /exec).
 *   5. Ouvre cette URL dans un navigateur : le message « OK » doit s'afficher.
 *   6. Colle cette URL dans CHACUN des 3 fichiers pack-72h.html, pack-mensuel.html et pack-complet.html, à la ligne
 *      endpoint: 'COLLE_ICI_LURL_DU_SCRIPT_GOOGLE'
 *   7. Si tu modifies ce script plus tard : « Déployer » > « Gérer les déploiements »
 *      > crayon > « Nouvelle version » > « Déployer » (l'URL reste la même).
 */

var CONFIG = {
  OWNER_EMAIL: 'contact.lumenaep@gmail.com',   // où recevoir les inscriptions
  FOLDER_NAME: 'LUMENA - Inscriptions',        // dossier créé automatiquement dans ton Drive
  MAX_PDF_BYTES: 1500000,                      // taille maximale d'un PDF accepté
  MAX_PER_DAY: 80                              // protection anti-spam (limite d'e-mails par jour)
};

/** Test de l'application (ouvrir l'URL /exec dans un navigateur affiche OK). */
function doGet() {
  return ContentService.createTextOutput('LUMENA - réception des inscriptions : OK');
}

/** Reçoit une inscription envoyée par les formulaires. */
function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '';
    if (!raw || raw.length > 2200000) return respond_({ ok: false, error: 'taille' });
    var d = JSON.parse(raw);
    if (!d.pdf || !d.name || !d.phone || !d.email || !d.pack || !d.ref) return respond_({ ok: false, error: 'champs' });

    var cache = CacheService.getScriptCache();
    if (cache.get('ref_' + String(d.ref))) return respond_({ ok: true, duplicate: true });   // évite les doublons
    var dayKey = 'n_' + Utilities.formatDate(new Date(), 'Africa/Brazzaville', 'yyyyMMdd');
    var count = parseInt(cache.get(dayKey) || '0', 10);
    if (count >= CONFIG.MAX_PER_DAY) return respond_({ ok: false, error: 'limite' });
    cache.put(dayKey, String(count + 1), 86400);
    cache.put('ref_' + String(d.ref), '1', 21600);

    var bytes = Utilities.base64Decode(d.pdf);
    if (bytes.length > CONFIG.MAX_PDF_BYTES || bytes.length < 200) return respond_({ ok: false, error: 'pdf' });
    // un vrai PDF commence par « %PDF »
    if (bytes[0] !== 37 || bytes[1] !== 80 || bytes[2] !== 68 || bytes[3] !== 70) return respond_({ ok: false, error: 'pdf' });

    var filename = safeName_(d.filename || ('LUMENA_' + d.ref + '.pdf'));
    var blob = Utilities.newBlob(bytes, 'application/pdf', filename);
    var file = getFolder_().createFile(blob);       // le fichier reste privé : seul ton compte y accède
    var link = file.getUrl();

    MailApp.sendEmail({
      to: CONFIG.OWNER_EMAIL,
      replyTo: clean_(d.email, 90),
      subject: '[LUMENA] Nouvelle inscription - ' + clean_(d.packName || d.pack, 30) + ' - ' + clean_(d.name, 60),
      body: mailBody_(d, link),
      htmlBody: mailHtml_(d, link),
      name: 'LUMENA - Inscriptions',
      attachments: [blob]
    });
    return respond_({ ok: true });
  } catch (err) {
    console.error(err);
    return respond_({ ok: false, error: 'erreur' });
  }
}

/** À exécuter une fois à la main pour autoriser le script et tester l'envoi. */
function testSetup() {
  var d = { packName: 'TEST', pack: 'TEST', ref: 'TEST-' + Date.now(), name: 'Test LUMENA', phone: '+242000000000', email: CONFIG.OWNER_EMAIL };
  var folder = getFolder_();
  MailApp.sendEmail(CONFIG.OWNER_EMAIL, '[LUMENA] Test de réception des inscriptions',
    'Si tu lis ce message, l\'envoi d\'e-mails fonctionne.\nDossier Drive : ' + folder.getUrl());
  Logger.log('Test terminé. Dossier : ' + folder.getUrl());
}

// ------------------------------------------------------------------ utilitaires
function respond_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function clean_(s, max) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001F\u007F]+/g, ' ').trim().slice(0, max || 200);
}

function safeName_(s) {
  var n = String(s).replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^_+|_+$/g, '');
  if (n.slice(-4).toLowerCase() !== '.pdf') n += '.pdf';
  return n.slice(0, 120);
}

function getFolder_() {
  var it = DriveApp.getFoldersByName(CONFIG.FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(CONFIG.FOLDER_NAME);
}

function mailBody_(d, link) {
  var L = [];
  L.push('Nouvelle inscription reçue par le formulaire LUMENA.');
  L.push('');
  L.push('Pack : ' + clean_(d.packName || d.pack, 40));
  L.push('Référence : ' + clean_(d.ref, 60));
  L.push('Date : ' + clean_(d.date, 40));
  L.push('');
  L.push('Nom : ' + clean_(d.name, 90));
  L.push('Téléphone (WhatsApp) : ' + clean_(d.phone, 30));
  L.push('E-mail : ' + clean_(d.email, 90));
  L.push('Pays / ville : ' + clean_(d.country, 60) + (d.city ? ' / ' + clean_(d.city, 60) : ''));
  L.push('');
  L.push('Situation : ' + clean_(d.situation, 60));
  L.push('Objectif : ' + clean_(d.goal, 60));
  L.push('Domaine visé : ' + clean_(d.domain, 120));
  L.push('Niveau d\'études : ' + clean_(d.level, 40));
  L.push('Échéance : ' + clean_(d.deadline, 70));
  L.push('Mode d\'accompagnement : ' + clean_(d.mode, 80));
  L.push('E-mail utilisé pour le paiement : ' + (d.payemail ? clean_(d.payemail, 90) : 'identique'));
  L.push('');
  L.push('Message : ' + (d.message ? clean_(d.message, 450) : 'aucun'));
  L.push('');
  L.push('Le PDF de la fiche est joint à cet e-mail et enregistré dans ton Drive :');
  L.push(link);
  L.push('');
  L.push('Pour répondre au client, utilise simplement « Répondre » : la réponse part vers son adresse e-mail.');
  return L.join('\n');
}

function esc_(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Reçu lisible envoyé à LUMENA (version HTML). */
function mailHtml_(d, link) {
  function row(label, value) {
    return '<tr><td style="padding:8px 12px;color:#6b6f73;width:38%;border-bottom:1px solid #eee">' + esc_(label) +
      '</td><td style="padding:8px 12px;font-weight:bold;border-bottom:1px solid #eee">' + esc_(value) + '</td></tr>';
  }
  var pays = clean_(d.country, 60) + (d.city ? ' / ' + clean_(d.city, 60) : '');
  var h = '<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:auto;color:#23272b">' +
    '<div style="background:#292d30;padding:18px 20px;border-radius:8px 8px 0 0">' +
    '<div style="color:#c6a664;font-size:12px;letter-spacing:3px">LUMENA · NOUVELLE INSCRIPTION</div>' +
    '<div style="color:#f2ebdd;font-size:22px;margin-top:6px">' + esc_(clean_(d.packName || d.pack, 40)) + '</div></div>' +
    '<table style="width:100%;border-collapse:collapse;border:1px solid #eee;border-top:0;font-size:14px">' +
    row('Nom complet', clean_(d.name, 90)) +
    row('Pack choisi', clean_(d.packName || d.pack, 40)) +
    row('Téléphone (WhatsApp)', clean_(d.phone, 30)) +
    row('Adresse e-mail', clean_(d.email, 90)) +
    row('Pays / ville', pays) +
    row('Situation', clean_(d.situation, 60)) +
    row('Objectif', clean_(d.goal, 60)) +
    row('Domaine visé', clean_(d.domain, 120)) +
    row('Niveau d\'études', clean_(d.level, 40) || '—') +
    row('Échéance', clean_(d.deadline, 70) || '—') +
    row('Mode d\'accompagnement', clean_(d.mode, 80)) +
    row('E-mail du paiement', d.payemail ? clean_(d.payemail, 90) : 'identique') +
    row('Message', d.message ? clean_(d.message, 450) : 'aucun') +
    row('Référence', clean_(d.ref, 60)) +
    row('Date', clean_(d.date, 40)) +
    '</table>' +
    '<p style="font-size:13px;color:#555">Le PDF de la fiche est joint à cet e-mail et enregistré dans ton Drive : ' +
    '<a href="' + esc_(link) + '">ouvrir le PDF</a>.</p>' +
    '<p style="font-size:13px;color:#555">Pour répondre au client, clique simplement sur « Répondre » : ta réponse part vers son adresse e-mail.</p></div>';
  return h;
}
