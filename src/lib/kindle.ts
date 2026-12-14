import nodemailer from "nodemailer";
import { config } from "./config";
import { bookPath, type Book } from "./library";
import { safeFileName } from "./text";

/** Amazon rejects personal documents by email above 50 MB. */
export const KINDLE_MAX_BYTES = 50 * 1024 * 1024;

export const kindleReady = () =>
  Boolean(config.smtp.host && config.smtp.from && config.kindles.length);

/** Mails the epub as is: Amazon converts it on arrival. Targets come only from the server config. */
export async function sendToKindle(book: Book, targetIndex: number): Promise<void> {
  const target = config.kindles[targetIndex];
  if (!target) throw new Error("Unknown Kindle");
  const { host, port, user, password, from } = config.smtp;
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: user ? { user, pass: password } : undefined,
    connectionTimeout: 15_000,
    socketTimeout: 120_000,
  });
  await transport.sendMail({
    from,
    to: target.address,
    subject: book.title,
    text: book.title,
    attachments: [
      {
        filename: `${safeFileName(book.title)}.epub`,
        path: bookPath(book),
        contentType: "application/epub+zip",
      },
    ],
  });
}
