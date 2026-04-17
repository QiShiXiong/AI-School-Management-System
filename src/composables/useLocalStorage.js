import { ref } from 'vue';

export function useLocalStorage(key, defaultValue) {
  const value = ref(defaultValue);
  
  const load = () => {
    try {
      const item = localStorage.getItem(key);
      if (item) {
        value.value = JSON.parse(item);
      }
    } catch (error) {
      console.error(`Error loading from localStorage (${key}):`, error);
    }
  };
  
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(value.value));
    } catch (error) {
      console.error(`Error saving to localStorage (${key}):`, error);
    }
  };
  
  const clear = () => {
    try {
      localStorage.removeItem(key);
      value.value = defaultValue;
    } catch (error) {
      console.error(`Error clearing from localStorage (${key}):`, error);
    }
  };
  
  return {
    value,
    load,
    save,
    clear
  };
}
