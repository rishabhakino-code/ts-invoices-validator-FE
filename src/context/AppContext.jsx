import { createContext, useContext, useState } from "react";

const AppContext = createContext();

export function AppProvider({ children }) {
  const [state, setState] = useState({
    stage: "idle",
    mspId: null,
    clientId: null,
    mspName: "",
    clientName: "",
    excelFile: null,
    pdfFile: null,
    sessionId: null,
  });

  return (
    <AppContext.Provider value={{ state, setState }}>
      {children}
    </AppContext.Provider>
  );
}

/* This is the missing export */
export function useApp() {
  return useContext(AppContext);
}