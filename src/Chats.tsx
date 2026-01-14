import { IconButton } from "./UI";
import { useState, ReactNode, useRef, useEffect } from "react";
import sanitizeHtml from "sanitize-html";
import MarkdownIt from "markdown-it";
import hljs from "highlight.js";
import "highlight.js/styles/github-dark.css";
import "./App.css";
import dm from "./assets/dm.svg";
import settings from "./assets/settings.svg";
import call from "./assets/call.svg";
import search from "./assets/search.svg";
import kebabH from "./assets/kebabh.svg";
import copyIcon from "./assets/copy.svg";

// В самом верху файла, после импортов
let mdInstance: MarkdownIt | null = null;

interface TabProps {
  showTab: (tab: string) => void;
}

interface ChatsListProps {
  chatSelected: boolean;
  children: ReactNode;
}

interface ChatProps {
  name: string;
  uuid: string;
  desc: string;
  date: string;
  isSelected?: boolean;
  onClick: (uuid: string) => void;
}

interface ChatFieldProps {
  uuid: string;
  firstName: string;
  lastName: string;
  lastSeen: string;
  children: ReactNode;
  onSendMessage: (message: string) => void;
}

interface MessageProps {
  isMine: boolean;
  children?: string;
  timestamp?: string;
}

interface MessageType {
  id: number;
  text: string;
  isMine: boolean;
  timestamp: string;
}

interface SettingsMenuProps {
  name: string;
  icon: string;
  onClick: () => void;
}

// Инициализируем highlight.js
hljs.configure({
  languages: [
    "javascript",
    "typescript",
    "python",
    "java",
    "cpp",
    "c",
    "csharp",
    "rust",
    "go",
    "php",
    "ruby",
    "swift",
    "kotlin",
    "bash",
    "sql",
    "json",
    "xml",
    "yaml",
    "css",
    "html",
  ],
  // tabReplace: "  ",
  // useBR: false,
});

const getMarkdownIt = (): MarkdownIt => {
  if (!mdInstance) {
    // Функция для highlight без циклической зависимости
    const highlightFn = (str: string, lang: string): string => {
      // Простая функция escape для кода без языка
      const escapeHtml = (html: string): string => {
        return html
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#039;");
      };

      if (lang && hljs.getLanguage(lang)) {
        try {
          return `<pre class="hljs rounded"><code class="language-${lang}">${
            hljs.highlight(str, { language: lang, ignoreIllegals: true }).value
          }</code></pre>`;
        } catch (__) {}
      }

      return `<pre class="hljs rounded"><code>${escapeHtml(str)}</code></pre>`;
    };

    mdInstance = new MarkdownIt({
      html: false,
      breaks: true,
      linkify: true,
      typographer: false, // ← ОТКЛЮЧАЕМ замену кавычек
      highlight: highlightFn,
    });

    // Применяем плагины
    try {
      // @ts-ignore
      mdInstance.use(require("markdown-it-mark"));
      // @ts-ignore
      mdInstance.use(require("markdown-it-multimd-table"), {
        multiline: true,
        rowspan: true,
        headerless: true,
      });
    } catch (e) {
      console.warn("Markdown plugins failed:", e);
    }
  }
  return mdInstance;
};

function CodeBlock({
  code,
  language = "",
}: {
  code: string;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Инициализируем подсветку кода
    hljs.highlightAll();

    // Если есть динамический контент, можно переинициализировать при изменениях
    hljs.configure({ ignoreUnescapedHTML: true });
  }, [code, language]); // Переинициализируем при изменении кода или языка

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const getLanguageName = (lang: string): string => {
    const langMap: Record<string, string> = {
      js: "JavaScript",
      javascript: "JavaScript",
      ts: "TypeScript",
      typescript: "TypeScript",
      py: "Python",
      python: "Python",
      java: "Java",
      cpp: "C++",
      c: "C",
      cs: "C#",
      csharp: "C#",
      objc: "Objective-C",
      rs: "Rust",
      rust: "Rust",
      hs: "Haskell",
      haskell: "Haskell",
      go: "Go",
      php: "PHP",
      rb: "Ruby",
      ruby: "Ruby",
      swift: "Swift",
      kt: "Kotlin",
      kotlin: "Kotlin",
      sc: "Scala",
      scala: "Scala",
      sh: "Bash",
      bash: "Bash",
      sql: "SQL",
      json: "JSON",
      xml: "XML",
      yaml: "YAML",
      yml: "YAML",
      css: "CSS",
      html: "HTML",
      md: "Markdown",
      markdown: "Markdown",
      pas: "Pascal",
      pascal: "Pascal",
      jsx: "JSX",
      tsx: "TSX",
      text: "Text",
    };
    return langMap[lang.toLowerCase()] || lang || "Code";
  };

  return (
    <div className="bg-gray-900 rounded-lg overflow-hidden my-1 border border-gray-700">
      <div className="flex justify-between items-center px-4 py-px bg-slate-800 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-gray-300">
            {getLanguageName(language)}
          </span>
          {language && (
            <span className="text-xs px-2 py-0.5 bg-slate-700 rounded text-gray-300">
              {language}
            </span>
          )}
        </div>
        <IconButton
          src={copyIcon}
          onClick={handleCopy}
          size={16}
          tooltipPosition="left"
          className="hover:bg-gray-700"
        >
          {copied ? "Скопировано!" : "Копировать"}
        </IconButton>
      </div>

      <div className="overflow-x-auto">
        <pre className="m-0">
          <code className={`language-${language} hljs`}>{code}</code>
        </pre>
      </div>
    </div>
  );
}

// Парсер Markdown
function parseMdAndSanitize(input: string): string {
  const mdInstance = getMarkdownIt();

  // 1. Парсим Markdown БЕЗ предварительного экранирования
  let html = mdInstance.render(input);

  // 2. Санитайзинг с правильными настройками
  return sanitizeHtml(html, {
    allowedTags: [
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "p",
      "br",
      "hr",
      "strong",
      "em",
      "b",
      "i",
      "u",
      "s",
      "del",
      "code",
      "pre",
      "blockquote",
      "ul",
      "ol",
      "li",
      "a",
      "img",
      "table",
      "thead",
      "tbody",
      "tr",
      "th",
      "td",
      "span",
      "div",
    ],
    allowedAttributes: {
      h1: ["class"],
      h2: ["class"],
      h3: ["class"],
      a: ["href", "title", "rel", "target"],
      img: [
        "src",
        "alt",
        "title",
        "class",
        "loading",
        "referrerpolicy",
        "width",
        "height",
      ],
      code: ["class"],
      pre: ["class"],
      span: ["class"],
      div: ["class"],
      table: ["class", "border", "cellpadding", "cellspacing"],
      th: ["colspan", "rowspan", "align", "valign", "class"],
      td: ["colspan", "rowspan", "align", "valign", "class"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      img: ["https", "data"],
    },
    allowedClasses: {
      code: ["hljs", "language-*", "lang-*"],
      pre: ["hljs"],
      span: ["hljs-*"],
      div: ["*"],
      table: ["*"],
    },
    // Ключевое: экранируем неразрешенные теги вместо удаления
    disallowedTagsMode: "escape",

    transformTags: {
      h1: (tagName, attribs) => {
        attribs.class =
          (attribs.class ? attribs.class + " " : "") + "text-4xl font-bold";
        return { tagName, attribs };
      },
      h2: (tagName, attribs) => {
        attribs.class =
          (attribs.class ? attribs.class + " " : "") + "text-2xl font-bold";
        return { tagName, attribs };
      },
      h3: (tagName, attribs) => {
        attribs.class = (attribs.class ? attribs.class + " " : "") + "text-xl";
        return { tagName, attribs };
      },
      a: (tagName, attribs) => {
        // Безопасность ссылок
        if (attribs.href?.startsWith("http")) {
          attribs.rel = "noopener noreferrer nofollow";
          attribs.target = "_blank";
        }
        // Убираем опасные протоколы
        if (attribs.href?.match(/^(javascript|data|vbscript):/i)) {
          delete attribs.href;
        }
        return { tagName, attribs };
      },
      img: (tagName, attribs) => {
        // Безопасность изображений
        if (attribs.src?.match(/^(javascript|data):/i)) {
          delete attribs.src;
        }
        // Lazy loading
        attribs.loading = "lazy";
        attribs.referrerpolicy = "no-referrer";

        // Дефолтный alt
        if (!attribs.alt) {
          attribs.alt = "Изображение";
        }

        // Удаляем все обработчики событий
        Object.keys(attribs).forEach((key) => {
          if (key.toLowerCase().startsWith("on") && key.length > 2) {
            delete attribs[key];
          }
        });

        // Стилизация
        attribs.class =
          (attribs.class ? attribs.class + " " : "") + "rounded-sm max-w-full";

        return { tagName, attribs };
      },
      iframe: () => {
        return { tagName: "div", attribs: { class: "iframe-blocked" } };
      },
      table: (tagName, attribs) => {
        attribs.class =
          (attribs.class ? attribs.class + " " : "") + "overflow-x-scroll";
        return { tagName, attribs };
      },
      th: (tagName, attribs) => {
        attribs.class =
          (attribs.class ? attribs.class + " " : "") +
          "border border-slate-300 p-2 min-w-10";
        return { tagName, attribs };
      },
      td: (tagName, attribs) => {
        attribs.class =
          (attribs.class ? attribs.class + " " : "") +
          "border border-slate-300 p-2 min-w-10";
        return { tagName, attribs };
      },
    },
  });
}

// Компонент для отображения Markdown
function MarkdownContent({ content }: { content: string }) {
  const html = parseMdAndSanitize(content);

  // Проверяем, есть ли блоки кода
  const hasCodeBlocks = html.includes('class="hljs"');

  if (!hasCodeBlocks) {
    // Нет блоков кода - рендерим как есть
    return <div dangerouslySetInnerHTML={{ __html: html }} />;
  }

  // Парсим HTML чтобы извлечь блоки кода
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const codePreElements = doc.querySelectorAll("pre.hljs");

  if (codePreElements.length === 0) {
    return <div dangerouslySetInnerHTML={{ __html: html }} />;
  }

  // Собираем части
  const parts: React.ReactNode[] = [];
  let currentHtml = html;

  codePreElements.forEach((preElement, index) => {
    const outerHTML = preElement.outerHTML;
    const codeElement = preElement.querySelector("code");

    if (!codeElement) return;

    const startIndex = currentHtml.indexOf(outerHTML);
    if (startIndex === -1) return;

    // Текст перед блоком кода
    if (startIndex > 0) {
      parts.push(
        <div
          key={`before-${index}`}
          dangerouslySetInnerHTML={{
            __html: currentHtml.substring(0, startIndex),
          }}
        />,
      );
    }

    // Блок кода
    const language =
      Array.from(codeElement.classList)
        .find((c) => c.startsWith("language-") || c.startsWith("lang-"))
        ?.replace(/^(language-|lang-)/, "") || "";

    // Восстанавливаем оригинальный код (textContent возвращает уже декодированный текст)
    const originalCode = codeElement.textContent || "";

    parts.push(
      <CodeBlock
        key={`code-${index}`}
        code={originalCode}
        language={language}
      />,
    );

    // Обрезаем обработанную часть
    currentHtml = currentHtml.substring(startIndex + outerHTML.length);
  });

  // Остаток после всех блоков кода
  if (currentHtml.length > 0) {
    parts.push(
      <div key="remainder" dangerouslySetInnerHTML={{ __html: currentHtml }} />,
    );
  }

  return <>{parts}</>;
}

function SideBar({ showTab }: TabProps) {
  const iconSize: number = 25;
  return (
    <div className="flex flex-col gap-1 justify-stretch bg-slate-800 w-20 pt-10 h-screen border-r border-slate-600">
      <div className="flex flex-col gap-3">
        <IconButton
          onClick={() => showTab("chats")}
          src={dm}
          size={iconSize}
          tooltipPosition="right"
        >
          Личные
        </IconButton>
      </div>
      <IconButton
        onClick={() => showTab("settings")}
        src={settings}
        size={iconSize}
        tooltipPosition="right"
      >
        Настройки
      </IconButton>
    </div>
  );
}

function ChatsList({ chatSelected = false, children }: ChatsListProps) {
  return (
    <div
      className={`h-screen ${
        chatSelected ? "w-80" : "w-full"
      } bg-slate-950 text-white overflow-y-auto`}
    >
      <div className="p-3">{children}</div>
    </div>
  );
}

function Chat({
  name,
  uuid,
  desc,
  date,
  isSelected = false,
  onClick,
}: ChatProps) {
  return (
    <button
      onClick={() => onClick(uuid)}
      className={`p-3 flex flex-row gap-4 items-center rounded-md hover:bg-slate-700 duration-100 w-full cursor-pointer mb-2 ${
        isSelected ? "bg-slate-600" : "bg-transparent"
      }`}
    >
      <img
        className="w-14 h-14 rounded-full border border-slate-400"
        src={`assets/avatars/${uuid}.png`}
        alt={name}
      />
      <div className="flex flex-col gap-1 flex-1 min-w-0">
        <div className="flex flex-row justify-between items-center">
          <h2 className="text-md font-medium truncate">{name}</h2>
          <p className="text-xs opacity-60 whitespace-nowrap">{date}</p>
        </div>
        <p className="text-sm opacity-80 text-left">{desc}</p>
      </div>
    </button>
  );
}

function Message({ isMine, children = "", timestamp }: MessageProps) {
  return (
    <div
      className={`p-3 rounded-xl max-w-lg mb-3 ${
        isMine
          ? "bg-sky-600 self-end rounded-br-xs"
          : "bg-slate-700 self-start rounded-bl-xs"
      }`}
      style={{ maxWidth: "min(500px, 70vw)" }}
    >
      <div
        className="text-white max-w-none break-words"
        style={{
          wordBreak: "break-word",
          overflowWrap: "break-word",
        }}
      >
        <MarkdownContent content={children} />
      </div>
      {timestamp && (
        <div
          className={`text-xs opacity-60 text-white mt-1 ${isMine ? "text-right" : "text-left"}`}
        >
          {timestamp}
        </div>
      )}
    </div>
  );
}

function ChatField({
  uuid,
  firstName,
  lastName,
  lastSeen,
  children,
  onSendMessage,
}: ChatFieldProps) {
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [children]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const scrollHeight = textareaRef.current.scrollHeight;
      const maxHeight = 120;
      textareaRef.current.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
      textareaRef.current.style.overflowY =
        scrollHeight > maxHeight ? "auto" : "hidden";
    }
  }, [message]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (message.trim()) {
        onSendMessage(message);
        setMessage("");
      }
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-900 w-4xl">
      <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-800">
        <div className="flex items-center gap-3">
          <img
            className="w-12 h-12 rounded-full border border-slate-500"
            src={`assets/avatars/${uuid}.png`}
            alt={`${firstName} ${lastName}`}
          />
          <div>
            <h2 className="text-lg font-semibold text-white">
              {firstName} {lastName}
            </h2>
            <p className="text-sm opacity-70 text-white">
              Был(а) в сети {lastSeen}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <IconButton
            src={call}
            onClick={() => console.log("Call")}
            size={20}
            tooltipPosition="bottom"
          >
            Позвонить
          </IconButton>
          <IconButton
            src={search}
            onClick={() => console.log("Search")}
            size={20}
            tooltipPosition="bottom"
          >
            Поиск
          </IconButton>
          <IconButton
            src={kebabH}
            onClick={() => console.log("More")}
            size={20}
            tooltipPosition="bottom"
          >
            Ещё
          </IconButton>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex flex-col">
          {children}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="p-4 border-t border-slate-700 bg-slate-800 backdrop-blur-xl">
        <div className="flex gap-2">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Зашифрованное сообщение"
            className="flex-1 p-3 bg-slate-700 text-white rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-sky-500"
            rows={1}
            style={{ minHeight: "40px", maxHeight: "120px" }}
          />
        </div>
        <div className="text-xs opacity-60 mt-2 text-white">
          Enter для отправки • Shift+Enter для новой строки
        </div>
      </div>
    </div>
  );
}

export function Chats() {
  const [activeTab, setActiveTab] = useState("chats");
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageType[]>([
    { id: 1, text: "Привет! Как дела?", isMine: false, timestamp: "12:00" },
    { id: 2, text: "Всё отлично! А у тебя?", isMine: true, timestamp: "12:01" },
    {
      id: 3,
      text: "Вот пример кода:\n```python\ndef hello():\n    print('Привет!')\n```\nИ таблицы:\n| Язык | Сложность |\n|------|-----------|\n| Python | Легко |\n| Rust | Сложно |",
      isMine: false,
      timestamp: "12:02",
    },
  ]);

  const chats = [
    {
      uuid: "deadbeef",
      name: "Для себя",
      desc: "Не забыть купить огурцы",
      date: "12:45",
    },
    {
      uuid: "user1",
      name: "Алексей",
      desc: "Завтра встретимся?",
      date: "11:30",
    },
    { uuid: "user2", name: "Мария", desc: "Спасибо за помощь!", date: "10:15" },
  ];

  const handleSendMessage = (text: string) => {
    const newMessage: MessageType = {
      id: messages.length + 1,
      text,
      isMine: true,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages([...messages, newMessage]);
  };

  const showTab = (tab: string) => {
    setActiveTab(tab);
    if (tab !== "chats") setSelectedChat(null);
  };

  return (
    <div className="flex flex-row h-screen bg-slate-950">
      <SideBar showTab={showTab} />

      {activeTab === "chats" && (
        <>
          <ChatsList chatSelected={!!selectedChat}>
            <div className="mb-4">
              <h2 className="text-2xl font-bold mb-3">Личные сообщения</h2>
              <div className="space-y-1">
                {chats.map((chat) => (
                  <Chat
                    key={chat.uuid}
                    {...chat}
                    isSelected={selectedChat === chat.uuid}
                    onClick={setSelectedChat}
                  />
                ))}
              </div>
            </div>
          </ChatsList>

          {selectedChat ? (
            <ChatField
              uuid={selectedChat}
              firstName={
                chats.find((c) => c.uuid === selectedChat)?.name ||
                "Пользователь"
              }
              lastName=""
              lastSeen="только что"
              onSendMessage={handleSendMessage}
            >
              {messages.map((msg) => (
                <Message
                  key={msg.id}
                  isMine={msg.isMine}
                  timestamp={msg.timestamp}
                >
                  {msg.text}
                </Message>
              ))}
            </ChatField>
          ) : (
            <div className="flex-1 flex items-center justify-center text-white"></div>
          )}
        </>
      )}

      {activeTab === "settings" && (
        <div className="flex-1 flex flex-row text-white p-3 gap-3">
          <div className="flex flex-col gap-2 w-full">
            <h1 className="text-2xl font-bold">Настройки</h1>
            <SettingsMenu
              name="Общие"
              icon={settings}
              onClick={() => /* setSettingsTab("general") */ {}}
            />
            <SettingsMenu
              name="Внешний вид"
              icon={settings}
              onClick={() => /* setSettingsTab("appearance") */ {}}
            />
            <SettingsMenu
              name="Уведомления и звуки"
              icon={settings}
              onClick={() => /* setSettingsTab("notifications") */ {}}
            />
            <SettingsMenu
              name="Звонки"
              icon={settings}
              onClick={() => /* setSettingsTab("calls")*/ {}}
            />
            <SettingsMenu
              name="Конфиденциальность"
              icon={settings}
              onClick={() => /* setSettingsTab("privacy")*/ {}}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/*function SettingsField() {
  const [settingsTab, setSettingsTab] = useState("general");
  switch (settingsTab) {
    case "general":
      return <div className="flex flex-col h-screen w-xl"></div>;
  }
} */

function SettingsMenu({ name, icon, onClick }: SettingsMenuProps) {
  return (
    <button
      onClick={onClick}
      className="p-3 flex flex-row gap-3 bg-transparent hover:bg-slate-600 duration-100 rounded-md cursor-pointer items-center"
    >
      <img src={icon} className="h-7 w-7" />
      <h2 className="text-md">{name}</h2>
    </button>
  );
}

export function Settings() {
  // HACK: НЕ ТРОГАТЬ А ТО ПИЗДЕЦ ВСЕМУ ЖИВОМУ!
  return <></>;
}
