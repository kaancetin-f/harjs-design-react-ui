// Değerle gelen HTML aynı origin'deki iframe'e yazıldığı için içindeki script sayfanın yetkisiyle çalışır.
// Bu yüzden yalnızca izin listesindeki etiket, nitelik ve adresler editöre geçer.

const ALLOWED_TAGS = new Set(
  (
    "a abbr address article aside audio b bdi bdo big blockquote br caption center cite code col colgroup dd del " +
    "details dfn div dl dt em figcaption figure font footer h1 h2 h3 h4 h5 h6 header hr i img ins kbd li main mark nav " +
    "ol p picture pre q rp rt ruby s samp section small source span strike strong sub summary sup table tbody td tfoot " +
    "th thead time tr tt u ul var video wbr"
  ).split(" "),
);

// İçeriği metin olarak da gösterilmemesi gereken etiketler; listede olmayan diğerleri açılır, çocukları kalır.
const DROPPED_TAGS = new Set(
  (
    "applet base embed frame frameset iframe input link math meta noembed noframes noscript object param plaintext " +
    "script select style svg template textarea title xmp"
  ).split(" "),
);

const ALLOWED_ATTRIBUTES = new Set(
  (
    "abbr align alt bgcolor border cellpadding cellspacing cite class color colspan controls datetime dir download " +
    "face headers height href hreflang id lang loop muted open poster rel reversed role rowspan scope size span src " +
    "start style target title type valign value width"
  ).split(" "),
);

const URL_ATTRIBUTES = new Set(["cite", "href", "poster", "src"]);
const LINK_PROTOCOLS = new Set(["http", "https", "mailto", "tel", "sms", "ftp"]);
const MEDIA_PROTOCOLS = new Set(["http", "https", "blob", "cid"]);

export const isAllowedTag = (tag: string): boolean => ALLOWED_TAGS.has(tag);

export const isDroppedTag = (tag: string): boolean => DROPPED_TAGS.has(tag);

// Tarayıcı adresteki kontrol karakterlerini yok sayar; "java\nscript:" da çalışır, bu yüzden önce onlar atılır.
export const isSafeUrl = (url: string, isMedia = false): boolean => {
  // Temizlenen karakterler zaten kontrol karakterleridir
  // eslint-disable-next-line no-control-regex
  const normalized = url.replace(/[\u0000-\u0020\u007f-\u00a0]/g, "").toLowerCase();
  const protocol = /^([^/?#:]*):/.exec(normalized)?.[1];

  // Protokolü olmayan adres (göreli yol, #bölüm, //host) script çalıştıramaz.
  if (protocol === undefined) return true;
  if (isMedia) return MEDIA_PROTOCOLS.has(protocol) || /^data:(image|audio|video)\//.test(normalized);

  return LINK_PROTOCOLS.has(protocol);
};

export const isAllowedAttribute = (tag: string, name: string, value: string): boolean => {
  // name yalnızca bağlantıda güvenlidir: <img name="body"> document.body'yi gölgeler.
  if (name === "name") return tag === "a";
  if (name.startsWith("data-") || name.startsWith("aria-")) return true;
  if (!ALLOWED_ATTRIBUTES.has(name)) return false;
  if (URL_ATTRIBUTES.has(name)) return isSafeUrl(value, name === "src" || name === "poster");

  return true;
};

const sanitizeChildren = (parent: Element) => {
  Array.from(parent.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) return;

    // Belge DOMParser'a aittir; bu yüzden instanceof yerine nodeType kullanılır.
    if (node.nodeType !== Node.ELEMENT_NODE) {
      node.remove();
      return;
    }

    const element = node as Element;
    const tag = element.localName;

    if (isDroppedTag(tag)) {
      element.remove();
      return;
    }

    sanitizeChildren(element);

    if (!isAllowedTag(tag)) {
      element.replaceWith(...Array.from(element.childNodes));
      return;
    }

    Array.from(element.attributes).forEach(({ name, value }) => {
      if (!isAllowedAttribute(tag, name, value)) element.removeAttribute(name);
    });
  });
};

// Temizlenmiş gövdeyi döner. DOMParser belgesinde script çalışmaz ve görseller yüklenmez.
export const sanitizeHtml = (html: string): HTMLElement => {
  const { body } = new DOMParser().parseFromString(`<body>${html}`, "text/html");
  sanitizeChildren(body);
  return body;
};
