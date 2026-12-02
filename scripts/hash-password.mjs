// Pakai: npm run hash-password -- "passwordBaru"
// Salin hasilnya ke ADMIN_PASSWORD_HASH di .env.local (bungkus dengan tanda kutip tunggal).
import bcrypt from "bcryptjs";

const pw = process.argv[2];
if (!pw || pw.length < 10) {
  console.error("Password minimal 10 karakter.  Contoh: npm run hash-password -- \"rahasiaKuat123\"");
  process.exit(1);
}
console.log(await bcrypt.hash(pw, 12));
