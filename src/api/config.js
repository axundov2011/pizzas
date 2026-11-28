export const backendUrl = (process.env.REACT_APP_API_URL || "http://localhost:5000")
  .replace(/\/+$/, "");

export const getImageUrl = (imageUrl) => {
  if (!imageUrl || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(imageUrl)) {
    return imageUrl;
  }

  return `${backendUrl}/${imageUrl.replace(/^\/+/, "")}`;
};
