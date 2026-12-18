# HARJS UI (@harjs/react-ui): Geliştirme Kuralları

Bu dosya kanonik kural setidir. Yeni yazılan **her bileşen** ve mevcut bir bileşene yapılan her büyük değişiklik bu kurallara uyar. Kural ile mevcut kod çelişirse, yeni kod bu dosyaya uyar. Eski kod dokunulduğu yerde bu düzene çekilir.

Ayrıntılı mimari notlar `.cursor/rules/*.mdc` dosyalarındadır. Bu dosya ise yazım düzeninin tek kaynağıdır.

## Komutlar

```bash
npm ci
npx tsc --noEmit                               # tip kontrolü
npm run build                                  # dist/ + dist/styles.css
node --test $(find src -name '*.test.ts')      # helper birim testleri (Node 22+)
npm run test:compat -- vite                    # uyumluluk smoke testi
npm run docs:dev                               # docs sitesi (localhost:3001)
```

Bir değişiklik bitmeden önce tip kontrolü ve birim testleri geçmelidir.

## 1. Klasör yapısı

```
src/components/<kategori>/<bileşen>/
  index.tsx          # public giriş, bileşenin kendisi (ya da compound bağlama)
  IProps.ts | Props.ts  # prop tipleri (hangisi olacağı kalıtım biçimine bağlı, bkz. §5)
  helpers.ts         # saf mantık (React'siz, test edilebilir)
  helpers.test.ts    # node:test ile helper testleri
  <Alt>.tsx / <alt>/ # alt parçalar (Group, Item, Header ...)
src/assets/css/components/<kategori>/<bileşen>/
  styles.css         # bileşenin ana CSS'i
  statuses.css, ...  # varyant/status kuralları, styles.css içinden @import
src/libs/core/application/locales/<bileşen>/
  I<Bileşen>Locale.ts, tr.ts, en.ts   # metin içeren bileşenler için
```

- Kategoriler: `charts`, `data-display`, `feedback`, `form`, `icons`, `layout`, `navigation`.
- Saf hesaplamalar (tarih, pozisyon, sayfalama, storage key vb.) bileşen dosyasına değil `helpers.ts` dosyasına yazılır ve test edilir.
- Kullanıcıya görünen sabit metin koda gömülmez. `@harjs/translation` + `locales/<bileşen>/{tr,en}.ts` kullanılır.

## 2. `index.tsx` iskeleti

Sıra değişmez:

```tsx
"use client";

// 1) React
import React, { useEffect, useRef, useState } from "react";
// 2) Tipler
import IProps from "./IProps";
// 3) Bileşenin CSS'i
import "../../../assets/css/components/<kategori>/<bileşen>/styles.css";
// 4) Diğer bileşenler, ikonlar, Utils, locale
import Button from "../../form/button";
import { Icon } from "../../icons";
import Utils from "../../../libs/infrastructure/shared/Utils";

// 5) Dosya düzeyi sabitler ve küçük yardımcılar (window/document'e modül seviyesinde ERİŞME)
const STATUS_ICON = { ... } as const;

const Xyz: React.FC<IProps> = ({
  children,
  variant = "surface",        // varsayılanlar destructuring içinde verilir
  status = "information",
  className,
  style,
  config,
  ...attributes
}) => {
  // refs
  // states
  // hooks
  // variables
  // methods
  // useEffects

  return (
    <div {...attributes} className={_xyzClassName.join(" ")} style={style}>
      ...
    </div>
  );
};

Xyz.displayName = "Xyz";
export default Xyz;
```

### Bölüm başlıkları (zorunlu ve bu sırayla)

Bileşen gövdesi şu yorum başlıklarıyla bölünür. Boş kalan bölümün başlığı yazılmaz, ama **sıra asla değişmez**:

| Başlık | İçerik |
| --- | --- |
| `// refs` | `useRef` değerleri (`_input`, `_panel`, `_onChange`) |
| `// states` | `useState` / `useReducer` |
| `// hooks` | `useTranslation`, `useMemo`, `useId`, `useCallback`, özel hook'lar |
| `// variables` | Türetilmiş değerler, className dizisi, render'a hazır düğümler |
| `// methods` | Olay işleyicileri ve iç fonksiyonlar (`handleClick`, `open`, `close`) |
| `// useEffects` | Tüm `useEffect` / `useLayoutEffect` blokları |

- Return'den hemen önce, effect'lere bağlı son bir hesaplama gerekiyorsa ikinci bir `// variables` bloğu eklenebilir.
- className dizisi `// refs` altına değil `// variables` altına yazılır.
- Her `useEffect` üstünde ne zaman çalıştığını anlatan tek satır Türkçe açıklama bulunur:
  `// value değiştiğinde input metnini güncelle`
- Açıklamalar Türkçe ve kısadır. Ne yapıldığını değil, **neden** yapıldığını yazar.

## 3. İsimlendirme

- Bileşen: PascalCase (`DatePicker`). Klasör: kebab-case (`date-picker`).
- Bileşen içindeki ref'ler ve iç (dışa açılmayan) değişkenler `_` önekiyle yazılır: `_harIframe`, `_alertClassName`.
- Olay işleyicileri `handle*`, dışarıdan gelen callback prop'ları `on*` biçimindedir.
- Kök CSS sınıfı `har-<bileşen>` olur. Alt elemanlar sade sınıf adları alır (`.body`, `.icon`) ve kök altında nesting ile yazılır.
- Helper fonksiyonları camelCase, sabitler UPPER_SNAKE_CASE olur.

## 4. className üretimi

```tsx
// variables
const _xyzClassName: string[] = [
  "har-xyz",
  ...Utils.GetClassName(variant, status, color, border, size, icon, className),
];
if (bar) _xyzClassName.push("has-bar", `has-bar-${bar.side}`);
```

- `.filter(Boolean)` gerekiyorsa dizide uygulanır. `.map((c) => c)` yazılmaz, doğrudan `.join(" ")` kullanılır.
- Kullanıcının `className` değeri her zaman en sonda birleşir. `{...attributes}` JSX'te `className` ve `style`'dan **önce** yayılır.

## 5. Prop tipleri (`IProps.ts` / `Props.ts`)

Dosya ve tip adı, tipin nasıl kurulduğuna göre seçilir:

| Durum | Dosya | Tanım |
| --- | --- | --- |
| Sözleşme `interface ... extends` ile kurulabiliyorsa (ortak `I*Props` arayüzleri + `HTMLAttributes`) | `IProps.ts` | `interface IProps extends ... { }` + `export default IProps` |
| Sözleşme `&` kesişimi ve/veya `\|` birleşimi gerektiriyorsa (tekli/çoklu discriminated union, başka bir bileşenin prop'larını `Omit<...>` ile devralıp birleştirme) | `Props.ts` | `type Props = { ... } & (IMultiple \| ISingle) & Omit<...>` |

Örnekler: Alert, Modal, Table → `IProps.ts`. Select, DatePicker, Upload (`IMultiple | ISingle`), Checkbox, Button.Group, Radio.Group (kesişim) → `Props.ts`. Union'ın kolları `IMultiple` / `ISingle` gibi `I` önekli interface olarak aynı dosyada yazılır.

`IProps.ts` örneği:

```ts
import type { HTMLAttributes } from "react";
import { IChildrenProps, IVariantProps, IStatusProps, IBorderProps } from "../../../libs/infrastructure/types/IGlobalProps";

export type XyzSide = "start" | "end";

interface IProps
  extends IChildrenProps,
    IVariantProps<{ component: "xyz" }>,
    IStatusProps<{ component: "xyz" }>,
    IBorderProps,
    HTMLAttributes<HTMLDivElement> {
  message?: string;
  config?: {                // bileşene özel ayarlar config altında toplanır
    bar?: boolean | { side?: XyzSide };
  };
}

export default IProps;
```

`Props.ts` örneği:

```ts
export interface IMultiple { multiple: true; value: Option[]; onChange: (v: Option[]) => void; }
export interface ISingle { multiple?: false; value?: Option; onChange: (v: Option | undefined) => void; }

type Props = {
  options: Option[];
  config?: { clear?: boolean };
} & (IMultiple | ISingle) &
  Omit<ComponentProps<typeof Input>, "value" | "onChange">;

export default Props;
```

- Önce `IGlobalProps.ts` ve `libs/infrastructure/types/index.ts` içindeki ortak tipler kullanılır. Yeni union veya enum yalnızca gerçekten yoksa eklenir (enum'lar için `shared/Enums.ts` düzeni izlenir).
- `any` kullanılmaz. Bilinmeyen tipler için `unknown` + daraltma kullanılır.
- Davranış farkları tipte ayrılır:
  - Tekli/çoklu seçim için discriminated union kullanılır (`multiple: true` → `value: Option[]`).
  - Controlled açılıp kapanma için `open: { get: boolean; set: Dispatch<SetStateAction<boolean>> }` kullanılır.
  - Controlled/uncontrolled ayrımı için prop tanımlıysa controlled, değilse iç state kullanılır.

## 6. Davranış kuralları

- **SSR güvenliği:** `window`, `document`, `sessionStorage` yalnızca effect veya handler içinde ya da `typeof window !== "undefined"` kontrolünden sonra kullanılır.
- **Overlay'ler** (Modal, Popover, Tooltip, Drawer): `createPortal(..., document.body)` kullanılır. ESC ile kapanma, dışarı tıklama, focus yönetimi ve focus geri yükleme zorunludur. Tetikleyici çocuğa ARIA nitelikleri `React.cloneElement` ile eklenir.
- **Erişilebilirlik:** Doğru `role` ve `aria-*` nitelikleri kullanılır. Klavye ile gezinme sağlanır (ok tuşları, Enter, Escape).
- **Listeler:** Sıralanabilen ya da değişebilen listelerde `key={index}` kullanılmaz. Kararlı bir id kullanılır.
- **HTML enjeksiyonu:** `dangerouslySetInnerHTML` / `innerHTML` yalnızca escape edilmiş ya da sanitize edilmiş içerikle kullanılır.
- **eslint-disable** ile bağımlılık dizisi susturulursa satır üstüne nedeni yazılır.
- **Compound bileşenler:** Base bileşen ayrı dosyada (`Button.tsx`) yazılır, `index.tsx` alt parçaları statik bağlar:

```tsx
type ButtonComponent = typeof ButtonBase & { Group: typeof ButtonGroup };
const Button = ButtonBase as ButtonComponent;
Button.Group = ButtonGroup;
export default Button;
```

## 7. CSS

- Dosya `src/assets/css/components/<kategori>/<bileşen>/styles.css` altında durur ve native CSS nesting kullanılır.
- Sabit değer yazılmaz, token kullanılır: `var(--space-12)`, `var(--radius-8)`, `var(--stroke-1)`, `var(--gray-800)`.
- Varyant ve status kuralları ayrı dosyaya (`statuses.css`, `variants.css`) yazılıp `@import url("./statuses.css");` ile çekilir.
- Bileşen içi tema değişkenleri `--_<ad>` biçiminde tanımlanır (`--_alert-fg`).

## 8. Public API

- Yeni bileşen `src/index.ts` içine hem import hem `export { ... }` olarak, doğru kategori başlığı altına eklenir.
- Yeni dışa açık tip `libs/infrastructure/types` altından export edilir.
- Paket sürümü (`package.json` → `version`) yayın öncesi yükseltilir.

## 9. Docs

Her yeni bileşen için iki parça yazılır:

1. `docs/content/docs/components/<kategori>/<ad>.mdx`

   ```mdx
   ---
   title: Xyz
   description: Tek cümlede ne işe yaradığı.
   ---

   Kısa tanım paragrafı: ana prop'lar ve ne zaman kullanılacağı.

   ## Import
   ## Usage          (varsayılanlar + <Example><XyzBasic /></Example>)
   ## Examples
   ### <Özellik>     (bir cümle açıklama + <Example>)
   ```

2. Her örnek için ayrı bir demo dosyası `docs/components/demos/<kategori>/<ad>/<örnek>.tsx`:

   ```tsx
   'use client';
   import { Xyz } from '@/lib/ui';
   export function XyzBasic() { return <Xyz ... />; }
   ```

## 10. Yeni bileşen kontrol listesi

- [ ] Benzer en az 2 bileşen incelendi (overlay / controlled / compound / form)
- [ ] Klasör yapısı ve kalıtıma uygun `IProps.ts` / `Props.ts` hazır
- [ ] `index.tsx` iskeleti ve bölüm başlık sırası doğru
- [ ] CSS token ve nesting ile yazıldı, `index.tsx` içinde import edildi
- [ ] Metinler locale dosyalarında (tr + en)
- [ ] Saf mantık `helpers.ts` içinde ve `helpers.test.ts` ile test edildi
- [ ] `src/index.ts` export'u eklendi
- [ ] Docs sayfası ve demo dosyaları yazıldı
- [ ] `npx tsc --noEmit` ve birim testleri geçti
