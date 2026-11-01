// Vaquita (/vaquita): dividir gastos con amigos. Base de datos Neon (Postgres), fotos en el Blob privado y avisos con Web Push.
import { neon } from "@neondatabase/serverless";
import { get, put } from "@vercel/blob";
import webpush from "web-push";
import { createVaquitaHandler, neonDb } from "../lib/vaquita.js";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URL_UNPOOLED;
const push = {
  generarClaves: () => webpush.generateVAPIDKeys(),
  enviar: (sub, payload, keys) => webpush.sendNotification(sub, payload, {
    TTL: 86400, vapidDetails: { subject: "https://pomodoro-facultad.vercel.app/vaquita", publicKey: keys.publicKey, privateKey: keys.privateKey },
  }),
};
export default createVaquitaHandler({ db: url ? neonDb(neon(url)) : null, blob: { get, put }, push });
