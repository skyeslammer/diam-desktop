use crate::key_crypto;
use dirs;
use rusqlite::{params, types::ToSqlOutput, Connection, Result, ToSql};
use std::path::PathBuf;
use uuid::Uuid;

struct Database {
    conn: Connection,        // Дисковая БД
    conn_memory: Connection, // Память БД
    db_path: PathBuf,
}

#[derive(Debug, Clone)]
pub struct Identity {
    pub uuid: Uuid,
    pub username: Option<Vec<u8>>,
    pub phone: Option<Vec<u8>>,
    pub verifier: Option<Vec<u8>>,
    pub logged_in_at: chrono::DateTime<chrono::Utc>,
    pub net_id: Option<Vec<u8>>,
    pub ikp: key_crypto::IdentityKeyPair,
    pub spk: key_crypto::SignedPreKey,
    pub otpk: key_crypto::OneTimePreKey,
}

impl Database {
    pub fn new(uuid: Uuid) -> Result<Self> {
        let db_path = get_db_path(&uuid);

        // Создаем директорию если не существует
        if let Some(parent) = db_path.parent() {
            match std::fs::create_dir_all(parent) {
                Ok(_) => (),
                Err(e) => {
                    eprintln!("Failed to create directory: {}", e);
                }
            };
        }

        // Открываем дисковую БД
        let conn = Connection::open(&db_path)?;

        // Открываем память БД
        let conn_memory = Connection::open_in_memory()?;

        // Инициализируем схемы в обеих БД
        Self::init_schema(&conn)?;
        Self::init_schema(&conn_memory)?;

        // Если дисковая БД уже существует, копируем данные в память
        if db_path.exists()
            && std::fs::metadata(&db_path)
                .expect("Metadata must exist")
                .len()
                > 0
        {
            Self::copy_disk_to_memory(&conn, &conn_memory)?;
        }

        Ok(Self {
            conn,
            conn_memory,
            db_path,
        })
    }

    fn init_schema(conn: &Connection) -> Result<()> {
        conn.execute_batch(
            r#"
            CREATE TABLE IF NOT EXISTS identity (
                uuid TEXT PRIMARY KEY NOT NULL,
                username BLOB,
                phone BLOB,
                verifier BLOB,
                logged_in_at TEXT NOT NULL,
                net_id BLOB,
                ikp_public BLOB NOT NULL,
                ikp_private BLOB NOT NULL,
                spk_id INTEGER NOT NULL,
                spk_public BLOB NOT NULL,
                spk_private BLOB NOT NULL,
                spk_signature BLOB NOT NULL,
                spk_timestamp INTEGER NOT NULL,
                spk_used BOOLEAN NOT NULL,
                otpk_id INTEGER NOT NULL,
                otpk_public BLOB NOT NULL,
                otpk_private BLOB NOT NULL,
                otpk_used BOOLEAN NOT NULL
            );

            CREATE TABLE IF NOT EXISTS signed_pre_keys (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                key_id INTEGER NOT NULL,
                public_key BLOB NOT NULL,
                private_key BLOB NOT NULL,
                signature BLOB NOT NULL,
                timestamp INTEGER NOT NULL,
                used BOOLEAN NOT NULL DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS one_time_pre_keys (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                key_id INTEGER NOT NULL,
                public_key BLOB NOT NULL,
                private_key BLOB NOT NULL,
                used BOOLEAN NOT NULL DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS sender_keys (
                group_id BLOB NOT NULL,
                sender_uuid TEXT NOT NULL,
                key_data BLOB NOT NULL,
                chain_key BLOB NOT NULL,
                message_index INTEGER NOT NULL DEFAULT 0,
                PRIMARY KEY (group_id, sender_uuid)
            );

            CREATE TABLE IF NOT EXISTS sessions (
                recipient_uuid TEXT NOT NULL PRIMARY KEY,
                session_data BLOB NOT NULL,
                chain_key_send BLOB,
                chain_key_recv BLOB,
                created_at TEXT NOT NULL,
                last_used TEXT NOT NULL
            );
            "#,
        )?;
        Ok(())
    }

    fn copy_disk_to_memory(source: &Connection, target: &Connection) -> Result<()> {
        let backup = Backup::new(source, target)?;
        backup.run_to_completion(5, std::time::Duration::from_millis(250), None)?;
        Ok(())
    }

    fn copy_memory_to_disk(&self) -> Result<()> {
        // Закрываем текущее соединение с диском
        drop(self.conn);

        // Удаляем старый файл БД
        if self.db_path.exists() {
            match std::fs::remove_file(&self.db_path) {
                Ok(_) => (),
                Err(e) => {
                    eprintln!("Failed to remove old DB!");
                }
            };
        }

        // Создаем новую дисковую БД
        let new_conn = Connection::open(&self.db_path)?;
        Self::init_schema(&new_conn)?;

        // Копируем из памяти на диск
        let backup = Backup::new(&self.conn_memory, &new_conn)?;
        backup.run_to_completion(5, std::time::Duration::from_millis(250), None)?;

        Ok(())
    }

    // Метод для принудительного сохранения
    pub fn save_to_disk(&self) -> Result<()> {
        self.copy_memory_to_disk()
    }

    // Методы для работы с данными (работают только с памятью)
    pub fn insert_identity(&self, identity: &Identity) -> Result<()> {
        self.conn_memory.execute(
            r#"
            INSERT OR REPLACE INTO identity
            (uuid, username, phone, verifier, logged_in_at, net_id,
             ikp_public, ikp_private, spk_id, spk_public, spk_private, spk_signature, spk_timestamp, spk_used,
             otpk_id, otpk_public, otpk_private, otpk_used)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            "#,
            params![
                identity.uuid.to_string(),
                identity.username,
                identity.phone,
                identity.verifier,
                identity.logged_in_at.to_rfc3339(),
                identity.net_id,
                identity.ikp.public_key,
                identity.ikp.private_key,
                identity.spk.key_id,
                identity.spk.public_key,
                identity.spk.private_key,
                identity.spk.signature,
                identity.spk.created_at,
                identity.spk.used,
                identity.otpk.key_id,
                identity.otpk.public_key,
                identity.otpk.private_key,
                identity.otpk.used,
            ],
        )?;
        Ok(())
    }

    pub fn get_identity(&self, uuid: &Uuid) -> Result<Option<Identity>> {
        let mut stmt = self.conn_memory.prepare(
            r#"
            SELECT uuid, username, phone, verifier, logged_in_at, net_id,
                   ikp_public, ikp_private, spk_id, spk_public, spk_private, spk_signature, spk_timestamp, spk_used,
                   otpk_id, otpk_public, otpk_private, otpk_used
            FROM identity WHERE uuid = ?
            "#,
        )?;

        let mut rows = stmt.query(params![uuid.to_string()])?;

        if let Some(row) = rows.next()? {
            let identity = Identity {
                uuid: Uuid::parse_str(&row.get::<_, String>(0)?).unwrap(),
                username: row.get(1)?,
                phone: row.get(2)?,
                verifier: row.get(3)?,
                logged_in_at: chrono::DateTime::parse_from_rfc3339(&row.get::<_, String>(4)?)
                    .unwrap()
                    .with_timezone(&chrono::Utc),
                net_id: row.get(5)?,
                ikp: key_crypto::IdentityKeyPair {
                    public_key: row.get(6)?,
                    private_key: row.get(7)?,
                },
                spk: key_crypto::SignedPreKey {
                    key_id: row.get(8)?,
                    public_key: row.get(9)?,
                    private_key: row.get(10)?,
                    signature: row.get(11)?,
                    created_at: row.get(12)?,
                    used: row.get(13)?,
                },
                otpk: key_crypto::OneTimePreKey {
                    key_id: row.get(14)?,
                    public_key: row.get(15)?,
                    private_key: row.get(16)?,
                    used: row.get(17)?,
                },
            };
            Ok(Some(identity))
        } else {
            Ok(None)
        }
    }
}

impl ToSql for chrono::DateTime<chrono::Utc> {
    fn to_sql(&self) -> Result<ToSqlOutput<'_>> {
        Ok(ToSqlOutput::from(self.to_rfc3339()))
    }
}

impl ToSql for &chrono::DateTime<chrono::Utc> {
    fn to_sql(&self) -> Result<ToSqlOutput<'_>> {
        Ok(ToSqlOutput::from(self.to_rfc3339()))
    }
}

impl Drop for Database {
    fn drop(&mut self) {
        if let Err(e) = self.copy_memory_to_disk() {
            eprintln!("Failed to save database to disk: {}", e);
            // Здесь можно добавить логику повторных попыток или уведомление пользователя
        }
    }
}

// Вспомогательная функция для получения пути
fn get_db_path(uuid: &Uuid) -> PathBuf {
    let mut path = if cfg!(target_os = "macos") {
        dirs::data_dir()
            .unwrap_or_else(|| PathBuf::from("."))
            .join("Diam")
    } else if cfg!(target_os = "linux") {
        dirs::data_local_dir()
            .unwrap_or_else(|| PathBuf::from("."))
            .join("Diam")
    } else if cfg!(target_os = "windows") {
        dirs::data_local_dir()
            .unwrap_or_else(|| PathBuf::from("."))
            .join("Diam")
    } else {
        PathBuf::from(".").join("Diam")
    };

    path.push(uuid.to_string());
    path.set_extension("db");
    path
}
