# HARJS UI (@harjs/react-ui): Geliştirme Kuralları

Bu dosya kanonik kural setidir. Yeni yazılan **her bileşen** ve mevcut bir bileşene yapılan her büyük değişiklik bu kurallara uyar. Kural ile mevcut kod çelişirse, yeni kod bu dosyaya uyar. Eski kod dokunulduğu yerde bu düzene çekilir.

Ayrıntılı mimari notlar `.cursor/rules/*.mdc` dosyalarındadır. Bu dosya ise yazım düzeninin tek kaynağıdır.

## Komutlar

```bash
npm ci
npx tsc --noEmit                               # tip kontrolü
npm run build                                  # dist/ + dist/styles.css
node --test $(find src -name '*.test.ts')      # helper birim testleri (Node 22+)
npm run lint:css                               # CSS'te ham değer (px, hex, weight) kalmadığını denetler
npm run tokens                                 # tokens.json'dan core token CSS'ini yeniden üretir
npm run test:compat -- vite                    # uyumluluk smoke testi
npm run docs:dev                               # docs sitesi (localhost:3001)
```

Bir değişiklik bitmeden önce tip kontrolü, birim testleri ve `lint:css` geçmelidir.

## 1. Klasör yapısı

```
src/components/<kategori>/<bileşen>/
  index.tsx          # public giriş, bileşenin kendisi (ya da compound bağlama)
  IProps.ts | Props.ts  # prop tipleri (hangisi olacağı kalıtım biçimine bağlı, bkz. §5)
  helpers.ts         # saf mantık (React'siz, test edilebilir)
  helpers.test.ts    # node:test ile helper testleri
  <Alt>.tsx / <alt>/ # alt parçalar (Group, Item, Header ...)
src/assets/css/components/<kategori>/<bileşen>/
  styles.css         # bileşenin ana CSS'i, parça dosyalarını @import eder
  color.css, radius.css, size.css, icon.css ...  # parça dosyaları
  templates/*.template.css + css.cjs             # renk/radius/size CSS'ini üreten şablonlar
src/libs/core/application/locales/<bileşen>/
  I<Bileşen>Locale.ts, tr.ts, en.ts   # metin içeren bileşenler için
```

- Kategoriler: `charts`, `data-display`, `feedback`, `form`, `icons`, `layout`, `navigation`.
- Saf hesaplamalar (tarih, pozisyon, sayfalama, storage key vb.) bileşen dosyasına değil `helpers.ts` dosyasına yazılır ve test edilir.
- Kullanıcıya görünen sabit metin koda gömülmez. `@harjs/translation` + `locales/<bileşen>/{tr,en}.ts` kullanılır.

## 2. `index.tsx` iskeleti

- Hook, state, effect ya da tarayıcı API'si kullanan her dosya `"use client";` ile başlar. Yalnızca prop alıp render eden saf alt parçalarda (çoğu `memo` ile sarılı) bu satır yazılmaz.
- Bileşen tipi `React.FC<IProps>` olur. DOM ref'i dışarı açılacaksa `forwardRef<HTMLElement, IProps>` kullanılır (Input, Table). Sık render edilen saf alt parçalar `memo` ile sarılır.
- Varsayılan değerler `defaultProps` ile değil destructuring içinde verilir.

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

Bileşen gövdesi şu yorum başlıklarıyla bölünür. Boş kalan bölümün başlığı yazılmaz:

| Başlık | İçerik |
| --- | --- |
| `// refs` | `useRef` değerleri (`_input`, `_panel`, `_onChange`) **ve className dizisi** (`_alertClassName`) |
| `// states` | `useState` / `useReducer` |
| `// hooks` | `useTranslation`, `useMemo`, `useId`, `useContext`, özel hook'lar |
| `// variables` | Türetilmiş değerler, render'a hazır düğümler |
| `// methods` | Olay işleyicileri ve iç fonksiyonlar (`handleClick`), `useCallback` ile sarılanlar dahil |
| `// useEffects` | Tüm `useEffect` / `useLayoutEffect` blokları |

- Kanonik sıra `refs → states → hooks → variables → methods → useEffects` şeklindedir.
- className dizisi bir türetilmiş değere ihtiyaç duyuyorsa (`iconPosition`, `bar` gibi) `// variables` bloğu `// refs`ten önce yazılabilir.
- Return'den hemen önce, effect'lere ya da metotlara bağlı son bir hesaplama gerekiyorsa ikinci bir `// variables` bloğu eklenebilir.
- Büyük bileşenlerde bir bölüm alt gruplara ayrılabilir: `// states -> Columns`, `// states -> Filters`, `// refs -> Latest`.
- Açık olmayan effect'lerin üstüne ne zaman ve neden çalıştığını anlatan tek satırlık bir açıklama yazılır: `// value değiştiğinde input metnini güncelle`.
- Açıklamalar tercihen Türkçe ve kısa yazılır. Ne yapıldığını değil, **neden** yapıldığını anlatır.

## 3. İsimlendirme

- Bileşen: PascalCase (`DatePicker`). Klasör: kebab-case (`date-picker`).
- `useRef` değerleri ve className dizileri `_` önekiyle yazılır: `_harIframe`, `_onChange`, `_alertClassName`. State'ler, türetilmiş değerler ve metotlar önek almaz: `const [open, setOpen]`, `iconPosition`, `handleClick`.
- Olay işleyicileri `handle*`, dışarıdan gelen callback prop'ları `on*` biçimindedir.
- Kök CSS sınıfı `har-<bileşen>` olur. Alt elemanlar sade sınıf adları alır (`.body`, `.icon`) ve kök altında nesting ile yazılır.
- Helper fonksiyonları camelCase, sabitler UPPER_SNAKE_CASE olur.

## 4. className üretimi

```tsx
// refs
const _xyzClassName: string[] = [
  "har-xyz",
  ...Utils.GetClassName(variant, status, color, border, size, icon, className),
];
if (bar) _xyzClassName.push("has-bar", `has-bar-${bar.side}`);
```

- Koşullu sınıflar `push` ile ya da dizide `cond ? "x" : undefined` + `.filter(Boolean)` ile eklenir.
- Render'da `className={_xyzClassName.join(" ")}` yazılır. Eski koddaki `.map((c) => c)` etkisizdir, yeni kodda yazılmaz.
- Alt elemanların sınıfları da aynı şekilde `_<ad>ClassName` dizisiyle kurulur.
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
- **Compound bileşenler:** Base bileşen ya ayrı dosyada (`Button.tsx`, `Checkbox.tsx`, `Radio.tsx`) ya da aynı `index.tsx` içinde `XBase` adıyla (`BadgeBase`, `BaseInput`) yazılır. `index.tsx` alt parçaları statik bağlar:

```tsx
type ButtonComponent = typeof ButtonBase & { Group: typeof ButtonGroup };
const Button = ButtonBase as ButtonComponent;
Button.Group = ButtonGroup;
export default Button;
```

## 7. CSS

- Ana dosya `src/assets/css/components/<kategori>/<bileşen>/styles.css` olur. Kurallar kök sınıf (`.har-xyz`) altında native CSS nesting (`&.blue`, `> .body`) ile yazılır.
- **Ham değer yazılmaz.** Uzunluk, renk, font ve süre değerlerinin hepsi `var(--...)` token'ı ile yazılır; `border-radius: 5px`, `padding: 14px`, `color: #333`, `font-weight: 600` gibi değerler kabul edilmez. `npm run lint:css` bunu denetler ve PR öncesi geçmelidir.
- Token katmanları (`src/assets/css/core/`):

  | Katman | Dosya | Örnek |
  | --- | --- | --- |
  | Primitive (Figma) | `tokens/primitives.css` | `--space-12`, `--radius-4`, `--stroke-1`, `--gray-500`, `--primary-600`, `--font-weight-strong` |
  | Semantic (Figma, Light/Dark) | `tokens/semantic.css` | `--color-text-primary`, `--color-background-default`, `--color-border-subtle`, `--color-background-brand-default` |
  | Tipografi (Figma text style) | `tokens/typography.css` | `--font-size-14`, `--line-height-20`, `--letter-spacing-minus-1`, `.har-type-body-md` |
  | Efekt (Figma) | `tokens/effects.css` | `--shadow-subtle`, `--shadow-default` |
  | Ölçek (Figma dışı kararlar) | `scale.css` | `--size-control-md`, `--size-icon-sm`, `--size-360`, `--z-index-popup`, `--motion-duration-220` |

- `tokens/` altındaki dosyalar `src/scripts/tokens/tokens.json` kaynağından `npm run tokens` ile üretilir ve elle düzenlenmez. Figma'da bir değişken değiştiğinde önce `tokens.json` güncellenir.
- Yalnız docs'taki Colors sayfasındaki renkler kullanılır: primitive palet (`tokens/primitives.css`, `--<aile>-<ton>` ör. `--blue-600`) ve Figma semantic token'ları (`tokens/semantic.css`, `--color-*`). Kütüphane bunların dışında renk değişkeni üretmez ve tanımlamaz; `core/tokens` altında olmayan bir `--color-*` adı `npm run lint:css` ile yakalanır.
- Temaya göre değişmesi gereken zemin, metin, ikon ve çerçeve renklerinde semantic token kullanılır (`--color-text-*`, `--color-icon-*`, `--color-background-*`, `--color-border-*`). Kullanıcının seçtiği palet renkleri (`color="blue"`) primitive tonu doğrudan kullanır (`--blue-600`). Primitive tonlar temaya göre değişmez; dark'ta farklı bir ton gerekiyorsa yeni değişken yazılmaz, `light-dark(var(--blue-700), var(--blue-400))` kullanılır (`color-scheme` semantic.css'teki `data-theme` seçicilerinden miras alınır). Karartma katmanı `--color-transparent-overlay`, dolu zemin ya da görsel üstü metin `--color-text-on-dark` ile yazılır; daha açık bir ton ya da saydam bir palet tonu gerekiyorsa `color-mix(in srgb, var(--blue-500) 8%, transparent)` kullanılır.
- Tema `<html data-theme="light|dark">` ile seçilir; nitelik yoksa sistem tercihi (`prefers-color-scheme`) uygulanır.
- Boşluk ve küçük ölçüler (≤ 80px) `--space-*`, daha büyük genişlik/yükseklikler `--size-*`, kontrol yükseklikleri `--size-control-*`, ikonlar `--size-icon-*` ile yazılır. Ölçekte olmayan bir değer gerekiyorsa en yakın token seçilir; gerçekten ölçek dışı bir sınır (ör. çizim tuvali) gerekiyorsa bileşen kökünde `--_<ad>-<amaç>: 8000px;` olarak tanımlanır ve kullanımda `var()` ile çağrılır.
- `em` ve `%` gibi göreli birimler ile `@media` kırılım değerleri serbesttir.
- Yeni bir ortak değer gerekiyorsa bileşene gömülmez; `scale.css` dosyasına (ya da Figma değişkeniyse `tokens.json` dosyasına) eklenir.
- Konuya göre ayrılan parça dosyaları (`color.css`, `radius.css`, `size.css`, `icon.css`, `statuses.css` ...) `styles.css` en üstünde `@import url("./color.css");` biçiminde çekilir.
- **Üretilen CSS elle düzenlenmez.** Renk, radius ve size varyantları birçok bileşende `templates/*.template.css` şablonlarından (`__COLOR__`, `__RADIUS__`, `__SIZE__` yer tutucuları) `css.cjs` ile üretilir. Değişiklik şablona yapılır, ardından o klasörde `node css.cjs` çalıştırılır.
- **Değişkenden değişken türetilmez.** Her token ham değerini taşır (`--color-text-primary: #09090b; /* gray-950 */`); `--a: var(--b)` biçiminde takma ad yazılmaz. Bileşenler core token'ı doğrudan kullanır: `font-weight: var(--font-weight-strong)`, `letter-spacing: var(--letter-spacing-minus-1)`. Bileşen kökünde `--_<ad>` yalnızca ölçek dışı ham bir değer için tanımlanır, başka bir token'ı yeniden adlandırmak için tanımlanmaz.
- Renk ailesi Figma'nın rol zincirini izler: Brand (`color="primary"`), Neutral (`gray`) ve Danger (`red`) için `--color-background-<rol>-default|strong|stronger|weakest`, `--color-text-<rol>`, `--color-border-<rol>`, `--color-transparent-<rol>-0|8|12` kullanılır. Diğer palet renkleri aynı tarifi primitive tonlarla izler: default 600, strong 700, stronger 800 (iki temada aynı), weakest 50 → dark 950, metin/ikon/çerçeve 700 → dark 400, yumuşak çerçeve 300 → dark 700 (Figma Danger zinciriyle aynı), etkileşim katmanı 500'ün %8 / %12'si (şablonlar için `src/scripts/css-cjs-shared.cjs` → `paletteRole`). Hover ve pressed durumları Strong / Stronger ya da %8 / %12 etkileşim katmanıdır; disabled, varsayılan görünümün `opacity: var(--opacity-disabled)` ile soluklaşmış halidir.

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
   ## Accessibility  (isteğe bağlı)
   ## Best practices (isteğe bağlı)
   ## Props          (| Prop | Type | Default | tablosu; iç içe alanlar `config.bar` biçiminde)
   ```

2. Her örnek için ayrı bir demo dosyası `docs/components/demos/<kategori>/<ad>/<örnek>.tsx`:

   ```tsx
   'use client';
   import { Xyz } from '@/lib/ui';
   export function XyzBasic() { return <Xyz ... />; }
   ```

3. Kayıtlar:
   - `docs/lib/ui.ts`: `export { default as Xyz } from "../../src/components/<kategori>/<ad>";`
   - `docs/lib/navigation.ts`: `{ title: "Xyz", slug: "<kategori>/<ad>" }`
   - `docs/components/mdx.tsx`: her demo fonksiyonu import edilip MDX bileşenleri listesine eklenir.

## 10. Yeni bileşen kontrol listesi

- [ ] Benzer en az 2 bileşen incelendi (overlay / controlled / compound / form)
- [ ] Klasör yapısı ve kalıtıma uygun `IProps.ts` / `Props.ts` hazır
- [ ] `index.tsx` iskeleti ve bölüm başlık sırası doğru
- [ ] CSS yalnızca token (`var(--...)`) ve nesting ile yazıldı, `npm run lint:css` geçti, `index.tsx` içinde import edildi (üretilen CSS şablondan üretildi)
- [ ] Metinler locale dosyalarında (tr + en)
- [ ] Saf mantık `helpers.ts` içinde ve `helpers.test.ts` ile test edildi
- [ ] `src/index.ts` export'u eklendi
- [ ] Docs sayfası (Props tablosu dahil), demo dosyaları ve docs kayıtları (`ui.ts`, `navigation.ts`, `mdx.tsx`) yazıldı
- [ ] `npx tsc --noEmit` ve birim testleri geçti
