// Utilitário para limpar cache completo
export const clearAllCache = () => {
  // Limpar localStorage (exceto auth)
  const authData = localStorage.getItem('auth-storage');
  localStorage.clear();
  if (authData) {
    localStorage.setItem('auth-storage', authData);
  }
  
  // Limpar sessionStorage
  sessionStorage.clear();
  
  // Forçar reload da página
  window.location.reload();
};

// Função para desenvolvimento - limpar tudo incluindo auth
export const clearAllCacheIncludingAuth = () => {
  localStorage.clear();
  sessionStorage.clear();
  window.location.href = '/admin/login';
};