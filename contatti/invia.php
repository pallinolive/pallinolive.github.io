<?php
/* Modulo contatti di pallino.org: manda il messaggio a info@pallino.org.
   Mittente tecnico noreply@pallino.org (stesso dominio, per non finire nello spam); "Rispondi" va a chi ha scritto. */
header('Content-Type: application/json; charset=utf-8');
$A = 'info@pallino.org';
$DA = 'noreply@pallino.org';

function esci($ok, $errore = '') {
  if (stripos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') === false) {   // invio senza JavaScript: torna alla pagina
    header('Location: ./?' . ($ok ? 'inviato=1' : 'errore=1')); exit;
  }
  echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'errore' => $errore]); exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') esci(false, 'Richiesta non valida.');

function pulisci($k, $max) { return mb_substr(trim(str_replace(["\r", "\0"], '', $_POST[$k] ?? '')), 0, $max); }
$nome = pulisci('nome', 100);
$email = pulisci('email', 150);
$circolo = pulisci('circolo', 150);
$argomento = pulisci('argomento', 100);
$messaggio = pulisci('messaggio', 5000);

// antispam: campo nascosto compilato o modulo inviato troppo in fretta (meno di 3 secondi) = robot
if (($_POST['sito'] ?? '') !== '') esci(true);
$t = (int)($_POST['t'] ?? 0);
if ($t > 0 && (microtime(true) * 1000 - $t) < 3000) esci(true);

if ($nome === '' || $messaggio === '') esci(false, 'Scrivi nome e messaggio.');
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || preg_match('/[\n,;]/', $email)) esci(false, "Controlla l'indirizzo email.");
$nome1 = preg_replace('/[\n]/', ' ', $nome);

$oggetto = 'Pallino · ' . ($argomento ?: 'Messaggio') . ' · ' . $nome1;
$testo = "Nome: $nome1\nEmail: $email\n" . ($circolo !== '' ? "Circolo: $circolo\n" : '') . "Argomento: $argomento\n\n$messaggio\n\n--\nInviato dal modulo di pallino.org il " . date('d/m/Y H:i') . ' da ' . ($_SERVER['REMOTE_ADDR'] ?? '?') . "\n";

$intestazioni = "From: Pallino <$DA>\r\nReply-To: $email\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit";
$ok = mail($A, '=?UTF-8?B?' . base64_encode($oggetto) . '?=', $testo, $intestazioni, '-f' . $DA);
esci($ok, 'Il messaggio non è partito. Riprova più tardi, oppure scrivi a info@pallino.org.');
