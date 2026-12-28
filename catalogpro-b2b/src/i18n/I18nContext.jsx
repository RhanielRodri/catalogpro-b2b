import { createContext, useContext } from "react";
import pt from "./pt";

const I18nContext = createContext({ locale: "pt", setLocale: () => {}, t: pt });

export function I18nProvider({ children }) {
  return (
    <I18nContext.Provider value={{ locale: "pt", setLocale: () => {}, t: pt }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useTranslation() {
  return useContext(I18nContext);
}
