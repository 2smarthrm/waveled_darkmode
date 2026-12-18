"use client"
import "~/assets/css/bootstrap.min.css";
import "~/assets/css/remixicon.css";
import "~/assets/css/fontawesome.css";
import "~/assets/css/main.css";
import "~/assets/css/app.css";
import "~/assets/css/app.min.css";
import "~/assets/css/animate.css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "~/assets/css/react-adjustment.css";
import "~/assets/css/aos.css";
import "~/assets/css/magnific-popup.css";
import React, { useEffect, useState } from "react";
import { Metadata } from "~/components/Section/Common/Metadata/Metadata";
import { usePathname } from "next/navigation";
import Loading from "~/components/Section/Common/Loading/Loading";
import SwitchMode from "~/components/Section/SwithMode/SwitchMode";
import Script from "next/script";



export default function RootLayout({ children }) {
  const [isLoading, setIsLoading] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 200); 
    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <html lang="en">
      <head>
        <title>{"Waveled" || Metadata.title}</title>
        <link rel="icon" href="https://ik.imagekit.io/fsobpyaa5i/Waveled_icon-11.png" sizes="any" />
        <meta name="description" content={`Oferecemos soluções completas em displays LED modulares, painéis LED transparentes e displays digitais para quiosques, lojas, eventos e espaços comerciais. 
        Trabalhamos com venda, aluguer e projetos personalizados, garantindo qualidade, impacto visual e tecnologia de ponta para comunicação digital eficaz
        (displays led, display led modular, painel led transparente, painéis led, displays digitais, quiosques digitais, aluguer de displays led, venda de displays led, ecrãs led, sinalética digital, digital signage, signage).` 
        || Metadata.description} />
        {Metadata.icons && (
          <React.Fragment>
            {Metadata.icons.icon.map((icon, index) => (
              <link key={index} rel="icon" href={icon} />
            ))}
            {Metadata.icons.apple && Metadata.icons.apple.map((appleIcon, index) => (
              <link key={index} rel="apple-touch-icon" href={appleIcon} />
            ))}
            {Metadata.icons.shortcut && Metadata.icons.shortcut.map((shortcutIcon, index) => (
              <link key={index} rel="shortcut icon" href={shortcutIcon} />
            ))}
          </React.Fragment>
          )}  
          <Script
          dangerouslySetInnerHTML={{
            __html: `
            function googleTranslateElementInit() {
              new google.translate.TranslateElement(
                {
                  pageLanguage: 'pt',
                  includedLanguages: 'pt,en,es,fr',
                  autoDisplay: false
                },
                'google_translate_element'
              );
            }
          `,
          }}
        /> 
        <Script
          src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
          async
        /> 
         <Script
        src="https://cdn.waplus.io/waplus-crm/settings/ossembed.js"
        strategy="afterInteractive"
        onLoad={() => {
          const options = {
            enabled: true,
            chatButtonSetting: {
              backgroundColor: "#16BE45",
              ctaText: "",
              borderRadius: "10000",
              marginLeft: "20",
              marginBottom: "20",
              marginRight: "20",
              position: "right",
              textColor: "#ffffff",
              phoneNumber: "",
              messageText: "👋🏻Hello",
              trackClick: true
            },
            brandSetting: {
              brandName: "Waveled",
              brandSubTitle: "Responde em 24 Horas",
              headerTextColor: "#fff",
              brandImg: "https://ik.imagekit.io/fsobpyaa5i/image-gen-16-1-jpg-2047%C3%971509--05-06-2026_12_24_PM.png",
              phoneNumber: "+351962607803",
              welcomeText:
                "Que bom falar com você!\nSe tiver dúvidas ou quiser mais informações, é só chamar no chat ! 😊",
              messageText: "Olá gostaria de saber mais sobre os produtos da waveled ",
              backgroundColor: "#0a5f54",
              ctaText: "Conversar no WhatsApp",
              borderRadius: "1000",
              autoShow: false,
              btnColor: "#16BE45", 
              trackClick: true
            }
          }; 
          if (typeof window !== "undefined" && window.CreateWhatsappChatWidget) {
            window.CreateWhatsappChatWidget(options);
          }
        }}
      /> 
        <Script src="/analytics.js" strategy="afterInteractive" />
      </head>
      <body  > 
        <Loading isLoading={isLoading} />
        <SwitchMode />
        {!isLoading && children}
      </body> 
    </html>
  );
}
