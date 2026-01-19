#[derive(Debug, Clone)]
pub struct IdentityKeyPair {
    pub public_key: Vec<u8>,  // IKpub (публичный ключ идентификации)
    pub private_key: Vec<u8>, // IKpriv (зашифрованный)
}

#[derive(Debug, Clone)]
pub struct SignedPreKey {
    pub key_id: u32,                               // ID ключа
    pub public_key: Vec<u8>,                       // SPKpub
    pub private_key: Vec<u8>,                      // SPKpriv (зашифрованный)
    pub signature: Vec<u8>,                        // Подпись от Identity Key
    pub created_at: chrono::DateTime<chrono::Utc>, // Время создания
    pub used: bool,                                // Был ли использован
}

#[derive(Debug, Clone)]
pub struct OneTimePreKey {
    pub key_id: u32,          // ID ключа
    pub public_key: Vec<u8>,  // OPKpub
    pub private_key: Vec<u8>, // OPKpriv (зашифрованный)
    pub used: bool,           // Был ли использован
}
