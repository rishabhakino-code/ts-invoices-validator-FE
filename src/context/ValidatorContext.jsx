import { createContext, useContext } from 'react';

export const ValidatorContext = createContext(null);

export const useValidatorContext = () => useContext(ValidatorContext);
