// Portable launcher uses a dedicated loopback port for the bundled model.
const raw=process.env.OFFICE_OLLAMA_PORT||'11434';
const port=Number(raw);
if(!/^\d+$/.test(raw)||!Number.isInteger(port)||port<1024||port>65535)throw Error('Geçersiz yerel model portu.');
export const LOCAL_OLLAMA_HOST='127.0.0.1:'+port;
export const LOCAL_OLLAMA_URL='http://'+LOCAL_OLLAMA_HOST;
