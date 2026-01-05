export const getAuthHeaders = (extraHeaders = {}) => {
    const token = localStorage.getItem('userToken');
    return {
      Authorization: `Bearer ${token}`,
      ...extraHeaders
    };
  };
  
  export const logout = () => {
    localStorage.removeItem('userToken');
  };