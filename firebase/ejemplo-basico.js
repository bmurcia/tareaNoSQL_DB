const path = require('path');
const admin = require('firebase-admin');

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

async function main() {
  const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!keyPath) {
    console.error(
      'Configura la ruta al JSON de la cuenta de servicio, por ejemplo:\n' +
        '  export GOOGLE_APPLICATION_CREDENTIALS="' +
        path.join(__dirname, 'serviceAccountKey.json') +
        '"\n' +
        '(Descarga la clave en Firebase Console → Project settings → Service accounts → Generate new private key.)\n' +
        'Si la ruta tiene espacios, usa comillas: export GOOGLE_APPLICATION_CREDENTIALS="/ruta completa/archivo.json"'
    );
    process.exit(1);
  }

  if (admin.apps.length === 0) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault()
    });
  }

  const db = admin.firestore();
  const ref = db.collection('demos').doc('ejemplo-basico');

  try {
    await ref.set({
      mensaje: 'Hola desde Node',
      actualizadoEn: admin.firestore.FieldValue.serverTimestamp()
    });
  } catch (err) {
    if (err.code === 7 && /Firestore API/i.test(String(err.details || ''))) {
      const activationUrl = err.errorInfoMetadata?.activationUrl;
      console.error(
        'La API de Cloud Firestore no está habilitada en este proyecto de Google Cloud, o aún no creaste Firestore.\n' +
          (activationUrl ? `Abre y pulsa "Habilitar":\n   ${activationUrl}\n` : '') +
          'Alternativa: Firebase Console → Firestore Database → Crear base de datos.\n' +
          'Espera 1–2 minutos tras habilitar y vuelve a ejecutar npm run ejemplo-basico.'
      );
      process.exit(1);
    }
    throw err;
  }

  const snap = await ref.get();
  console.log('Documento:', snap.id, snap.data());

  await admin.app().delete();
}
