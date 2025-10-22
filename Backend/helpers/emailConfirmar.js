import nodemailer from "nodemailer";



const emailConfirmar = async (datos) => {
  const transporter = nodemailer.createTransport({
  service:"Gmail",
  // service: 'Outlook365',
  // host: "smtp.outlook.com",
  // port: 587,
  // secure: false, // true for 465, false for other ports
  auth: {
      
      user: process.env.STP_USER_EMAIL,
      pass: process.env.STP_USER_APP_PASSWORD,
  },
  // SOLUCIÓN: Añadir esta opción para desarrollo
  tls: {
    rejectUnauthorized: false
  }
});
    const {email, codigo} = datos;
    // Enviar el email
    const info = await transporter.sendMail({
        from: `"Sistema de Informacion FIFOMI" <${process.env.STP_USER_EMAIL}>`, 
      to: email,
      subject: "Código de verificación de SIF",
      html:`
        <div style="font-family: Arial, sans-serif; background-color: #2E27F5; padding: 20px; border-radius: 8px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); margin: 1em;">
          <h1 style="color: #000000; text-align: center; color: #f5f5f5; font-size: 2em;">Código de Verificación:</h1>
          
            <div style="font-size: 24px; font-weight: bold; margin: 20px 0; padding: 10px; background-color: #ffffff; width: auto;box-shadow: 0 2px 12px rgba(0,0,0,0.08); border-radius: 8px; margin: 2em;">
            
            
                <p style="text-align: center;  letter-spacing: .5em; font-weight: bold; font-size: 2.4em;">${codigo}</p>
            </div>
    </div>
            `
    });

    console.log("Mensaje enviado: %s", info.messageId);
};

export default emailConfirmar;
