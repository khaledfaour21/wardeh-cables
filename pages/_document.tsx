import { Html, Head, Main, NextScript, DocumentContext } from "next/document";
import Document from "next/document";
export default class Shell extends Document<{ en: boolean }> {
  static async getInitialProps(ctx: DocumentContext) {
    const props = await Document.getInitialProps(ctx);
    return { ...props, en: ctx.asPath?.split("/")[1] === "en" };
  }
  render() {
    return (
      <Html
        lang={this.props.en ? "en" : "ar"}
        dir={this.props.en ? "ltr" : "rtl"}
      >
        <Head>
          <link rel="icon" href="/icon.svg" />
        </Head>
        <body>
          <script
            dangerouslySetInnerHTML={{
              __html:
                "try{document.documentElement.classList.toggle('light',localStorage.getItem('wardeh-theme')==='light')}catch{}",
            }}
          />
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
