import { ReactNode, useState, useRef, useCallback } from "react";
import "./App.css";
import { Button, Link, TextEdit, TextEditStyle, Switch } from "./UI";

interface WindowProps {
  switchWindow: (window: string) => void;
}

interface SetupWindowProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

enum RegisterMethod {
  SeedPhrase = "seed",
  Credentials = "credentials",
  Guest = "guest",
}

function SetupWindow({ title, subtitle, children }: SetupWindowProps) {
  return (
    <div className="flex flex-col gap-6 items-center justify-center bg-slate-900 h-screen w-screen font-sans fixed">
      <h1 className="text-4xl text-white font-bold">{title}</h1>
      <h2 className="text-md text-white">{subtitle}</h2>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

export function Hello({ switchWindow }: WindowProps) {
  return (
    <SetupWindow
      title="Добро пожаловать в Diam."
      subtitle="Надёжный и безопасный мессенджер, что вас не предаст."
    >
      <Button text="Привет" onClick={() => switchWindow("register")} />
      <Link text="Уже есть аккаунт?" href={() => switchWindow("login")} />
    </SetupWindow>
  );
}

export function Register({ switchWindow }: WindowProps) {
  const [method, setMethod] = useState<RegisterMethod>(
    RegisterMethod.Credentials,
  );

  // ВСЕ состояния должны быть здесь, а не внутри switch-case
  const textEditWidth: number = 140;
  const [usePassword, setUsePassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<
    string | null
  >(null);

  // Валидация пароля в реальном времени
  const validatePassword = (pass: string, confirm: string) => {
    if (!usePassword) return;

    let hasError = false;

    // Валидация основного пароля
    if (pass.length > 0 && pass.length < 8) {
      setPasswordError("Минимум 8 символов");
      hasError = true;
    } else {
      setPasswordError(null);
    }

    // Валидация подтверждения
    if (confirm.length > 0 && pass !== confirm) {
      hasError = true;
    } else {
      setConfirmPasswordError(null);
    }

    return !hasError;
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    validatePassword(newPassword, confirmPassword);
  };

  const handleConfirmPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const newConfirm = e.target.value;
    setConfirmPassword(newConfirm);
    validatePassword(password, newConfirm);
  };

  const handleCredentialsSubmit = () => {
    if (!email) {
      alert("Введите email или телефон");
      return;
    }

    if (usePassword) {
      if (!password || !confirmPassword) {
        alert("Заполните оба поля пароля");
        return;
      }

      if (!validatePassword(password, confirmPassword)) {
        return;
      }

      if (password !== confirmPassword) {
        alert("Пароли не совпадают");
        return;
      }

      if (password.length < 8) {
        alert("Пароль должен быть минимум 8 символов");
        return;
      }

      // Логика регистрации с паролем
      switchWindow("login");
    } else {
      // Логика отправки кода
      console.log(`Отправляем код на: ${email}`);
      switchWindow("profileSetup");
      // switchWindow("verify_code");
    }
  };

  // Рендерим контент в зависимости от выбранного метода
  const renderContent = () => {
    switch (method) {
      case RegisterMethod.SeedPhrase:
        return (
          <>
            <div className="text-white text-center">
              <p className="mb-4">Запишите на листке бумаги эти 20 слов.</p>
              <p>Это — ваша сид-фраза, ключ к вашему аккаунту.</p>
              <p className="mb-6">Храните их в надёжном месте и не теряйте.</p>

              {/* Заглушка для сид-фразы */}
              <div className="mb-6 overflow-auto max-h-[220px] w-[300px] border border-slate-600 rounded-md p-2 font-mono">
                <div className="grid grid-cols-2 auto-rows-auto p-2">
                  {/* Первая колонка (слова 1-10) */}
                  <div className="flex flex-col gap-2">
                    {Array.from({ length: 10 }).map((_, idx) => (
                      <div key={idx} className="flex items-center gap-1">
                        <div className="w-5 text-right">
                          <span className="text-gray-400 text-xs">
                            {idx + 1}
                          </span>
                        </div>
                        <div className="flex-1 bg-slate-800 rounded text-sm py-2 px-2 text-center truncate">
                          word{idx + 1}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Вторая колонка (слова 11-20) */}
                  <div className="flex flex-col gap-2">
                    {Array.from({ length: 10 }).map((_, idx) => (
                      <div key={idx} className="flex items-center gap-1">
                        <div className="w-5 text-right">
                          <span className="text-gray-400 text-xs">
                            {idx + 11}
                          </span>
                        </div>
                        <div className="flex-1 bg-slate-800 rounded text-sm py-2 px-2 text-center truncate">
                          word{idx + 11}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <Button
                text="Я записал(а)"
                onClick={() => switchWindow("login")}
              />
            </div>
          </>
        );

      case RegisterMethod.Credentials:
        return (
          <>
            <div className="flex flex-col gap-3 w-80">
              <TextEdit
                placeholder="Электропочта или телефон"
                width={textEditWidth}
                type="text"
                onChange={(e) => setEmail(e.target.value)}
                style={TextEditStyle.Normal}
                value={email} // Добавляем value для контролируемого input
              />

              <div className="flex flex-row gap-2">
                <Switch activeByDefault={false} onChange={setUsePassword} />
                <p className="text-sm text-gray-300 content-center">
                  Задать пароль
                </p>
              </div>

              {/* Анимированный контейнер для полей пароля */}
              <div
                className={`
                  transition-all duration-500 ease-in-out
                  ${usePassword ? "max-h-48 opacity-100" : "max-h-0 opacity-0"}
                `}
              >
                <div className="flex flex-col gap-3 pt-2">
                  <div className="space-y-1">
                    <TextEdit
                      placeholder="Пароль"
                      width={textEditWidth}
                      type="password"
                      onChange={handlePasswordChange}
                      value={password}
                      style={
                        passwordError
                          ? TextEditStyle.Error
                          : TextEditStyle.Normal
                      }
                    />
                    {passwordError && (
                      <p className="text-xs text-red-400 pl-1 animate-pulse">
                        ⚠️ {passwordError}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <TextEdit
                      placeholder="Повторите пароль"
                      width={textEditWidth}
                      type="password"
                      onChange={handleConfirmPasswordChange}
                      value={confirmPassword}
                      style={
                        confirmPasswordError
                          ? TextEditStyle.Error
                          : TextEditStyle.Normal
                      }
                    />
                    {confirmPasswordError && (
                      <p className="text-xs text-red-400 pl-1 animate-pulse">
                        ⚠️ {confirmPasswordError}
                      </p>
                    )}
                  </div>

                  {/* Визуальный индикатор совпадения паролей */}
                  {usePassword &&
                    password.length > 0 &&
                    confirmPassword.length > 0 && (
                      <div className="flex items-center gap-2">
                        <div
                          className={`
                            w-3 h-3 rounded-full transition-all duration-300
                            ${
                              password === confirmPassword
                                ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"
                                : "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.3)]"
                            }
                          `}
                        />
                        <span
                          className={`
                            text-xs transition-all duration-300
                            ${password === confirmPassword ? "text-green-400" : "text-red-400"}
                          `}
                        >
                          {password === confirmPassword
                            ? "✓ Пароли совпадают"
                            : "✗ Пароли не совпадают"}
                        </span>
                      </div>
                    )}
                </div>
              </div>

              <Button
                text={usePassword ? "Зарегистрироваться" : "Получить код"}
                onClick={handleCredentialsSubmit}
                // Блокируем кнопку если есть ошибки
                disabled={
                  usePassword && (!!passwordError || !!confirmPasswordError)
                }
              />
            </div>
          </>
        );

      case RegisterMethod.Guest:
        return (
          <>
            <div className="text-white text-center">
              <p className="mb-4 w-md">
                Вы можете войти как гость, чтобы опробовать функции мессенджера.
                Вы не можете писать не-контактам, менять аватар и имя, создавать
                группы, каналы или места, но вы сможете стать обычным
                пользователем, пройдя регистрацию. Также гость исчезнет навсегда
                спустя 24 часа, или после выхода из приложения.
              </p>
              <Button
                text="Войти как гость"
                onClick={() => switchWindow("chats")}
              />
            </div>
          </>
        );
    }
  };

  return (
    <SetupWindow
      title="Давайте зарегистрируемся."
      subtitle="Выберите удобный вам способ регистрации."
    >
      {/* Табы для выбора метода */}
      <div className="flex gap-2 mb-6">
        {Object.values(RegisterMethod).map((methodKey) => (
          <button
            key={methodKey}
            className={`px-4 py-2 rounded transition ${
              method === methodKey
                ? "bg-sky-600 text-white"
                : "bg-slate-800 text-gray-400 hover:bg-slate-700"
            } cursor-pointer`}
            onClick={() => setMethod(methodKey)}
          >
            {methodKey === RegisterMethod.SeedPhrase && "Обезличенный"}
            {methodKey === RegisterMethod.Credentials && "Телефон/почта"}
            {methodKey === RegisterMethod.Guest && "Гость"}
          </button>
        ))}
      </div>

      {renderContent()}

      <div className="mt-4 flex flex-col gap-3">
        <Link text="Уже есть аккаунт?" href={() => switchWindow("login")} />
        <Link text="Назад" href={() => switchWindow("hello")} />
      </div>
    </SetupWindow>
  );
}

export function ProfileSetup({ switchWindow }: WindowProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((file: File) => {
    setUploadError(null);

    // Проверка типа файла
    if (!file.type.startsWith("image/")) {
      setUploadError("Пожалуйста, выберите изображение");
      return;
    }

    // Проверка размера (макс 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Изображение должно быть меньше 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      // Можно добавить ресайз изображения здесь
      setAvatar(result);
    };
    reader.onerror = () => {
      setUploadError("Ошибка при чтении файла");
    };
    reader.readAsDataURL(file);
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files?.[0];
      if (file) {
        handleFileSelect(file);
      }
    },
    [handleFileSelect],
  );

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveAvatar = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAvatar(null);
  };

  const handleSubmit = () => {
    if (!firstName.trim()) {
      setUploadError("Имя обязательно для заполнения");
      return;
    }

    // Здесь можно отправить данные на сервер
    const profileData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      avatar: avatar, // Base64 или URL после загрузки на сервер
    };

    console.log("Профиль сохранен:", profileData);

    // Переключаем окно
    switchWindow("chats");
  };

  return (
    <SetupWindow
      title="Настройте профиль по вкусу."
      subtitle="Напишите имя и фамилию, поставьте аватар. Позже вы можете в настройках дополнительно настроить свой профиль."
    >
      <div className="flex flex-col items-center gap-8">
        {/* Аватар с drag-n-drop */}
        <div
          className={`relative w-32 h-32 rounded-full border-2 border-dashed flex items-center justify-center cursor-pointer transition-all
            ${
              isDragging
                ? "border-blue-500 bg-blue-50 scale-105"
                : avatar
                  ? "border-transparent"
                  : "border-slate-300 hover:border-slate-400 hover:bg-slate-50"
            }`}
          onClick={handleAvatarClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          title={
            avatar
              ? "Нажмите для изменения"
              : "Нажмите или перетащите изображение"
          }
        >
          {avatar ? (
            <>
              <img
                src={avatar}
                alt="Аватар"
                className="w-full h-full rounded-full object-cover"
              />
              <button
                onClick={handleRemoveAvatar}
                className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                title="Удалить аватар"
              >
                ×
              </button>
              <div className="absolute inset-0 rounded-full bg-black bg-opacity-0 hover:bg-opacity-30 transition-opacity flex items-center justify-center opacity-0 hover:opacity-100">
                <span className="text-white text-sm font-medium">Изменить</span>
              </div>
            </>
          ) : (
            <>
              <img
                src="assets/plus.svg"
                alt="Добавить аватар"
                className="w-12 h-12 opacity-60"
              />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <span className="text-slate-600 text-sm">
                  Перетащите или нажмите
                </span>
              </div>
            </>
          )}

          {/* Скрытый input для выбора файла */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileInputChange}
          />
        </div>

        {isDragging && (
          <div className="fixed inset-0 bg-black bg-opacity-10 flex items-center justify-center z-50 pointer-events-none">
            <div className="bg-white p-6 rounded-lg shadow-lg border-2 border-dashed border-blue-500">
              <p className="text-lg font-medium text-blue-600">
                Отпустите для загрузки аватара
              </p>
            </div>
          </div>
        )}

        {/* Поля ввода */}
        <div className="flex flex-col w-full max-w-md gap-4">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="firstName"
              className="text-sm font-medium text-slate-700"
            >
              Имя *
            </label>
            <input
              id="firstName"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="p-3 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
              placeholder="Введите ваше имя"
              maxLength={50}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="lastName"
              className="text-sm font-medium text-slate-700"
            >
              Фамилия
            </label>
            <input
              id="lastName"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="p-3 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
              placeholder="Введите вашу фамилию (если есть)"
              maxLength={50}
            />
          </div>
        </div>

        {/* Ошибки */}
        {uploadError && (
          <div className="text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-200">
            {uploadError}
          </div>
        )}

        {/* Подсказка по форматам */}
        <div className="text-sm text-slate-500 text-center">
          Поддерживаемые форматы: JPG, PNG, GIF. Максимальный размер: 5MB.
        </div>

        {/* Кнопка отправки */}
        <Button
          text="Завершить"
          onClick={handleSubmit}
          disabled={!firstName.trim()}
        />
      </div>
    </SetupWindow>
  );
}
