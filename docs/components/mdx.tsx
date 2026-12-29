/**
 * MDX component map for docs pages. Demo exports live in
 * `docs/components/demos/` and are registered here so MDX can render
 * `<ButtonBasic />` etc. Do not put live example source in MDX files.
 */
import { CodeBlock } from '@/components/copy-button';
import { Example } from '@/components/example';
import { Preview, Cards, Card } from '@/components/preview';
import { IconGallery } from '@/components/ds/icon-gallery';
import {
  EffectTokens,
  FontTokens,
  PrimitivePalette,
  RadiusScale,
  SemanticColors,
  SpaceScale,
  StrokeScale,
  TypeStyles,
} from '@/components/ds/foundations';
import { ButtonBasic } from '@/components/demos/form/button/basic';
import { ButtonVariants } from '@/components/demos/form/button/variants';
import { ButtonSizes } from '@/components/demos/form/button/sizes';
import { ButtonRadius } from '@/components/demos/form/button/radius';
import { ButtonShapes } from '@/components/demos/form/button/shapes';
import { ButtonIcons } from '@/components/demos/form/button/icons';
import { ButtonFullWidth } from '@/components/demos/form/button/full-width';
import { ButtonAlign } from '@/components/demos/form/button/align';
import { ButtonDisabled } from '@/components/demos/form/button/disabled';
import { ButtonLoading, ButtonLoadingSpinner } from '@/components/demos/form/button/loading';
import { ButtonPosition } from '@/components/demos/form/button/position';
import { ButtonActionBasic } from '@/components/demos/form/button/action/basic';
import { ButtonSplitBasic } from '@/components/demos/form/button/split/basic';
import { ButtonGroupBasic } from '@/components/demos/form/button/group/basic';
import { ButtonGroupVariants } from '@/components/demos/form/button/group/variants';
import { CheckboxBasic } from '@/components/demos/form/checkbox/basic';
import { CheckboxSizes } from '@/components/demos/form/checkbox/sizes';
import { CheckboxDisabled } from '@/components/demos/form/checkbox/disabled';
import { CheckboxValidation, CheckboxValidationGroup } from '@/components/demos/form/checkbox/validation';
import { CheckboxCardBasic } from '@/components/demos/form/checkbox/card/basic';
import { CheckboxCardOrientation } from '@/components/demos/form/checkbox/card/orientation';
import { CheckboxCardVariants } from '@/components/demos/form/checkbox/card/variants';
import { CheckboxCardIcons } from '@/components/demos/form/checkbox/card/icons';
import { CheckboxGroupBasic } from '@/components/demos/form/checkbox/group/basic';
import { CheckboxGroupOrientation } from '@/components/demos/form/checkbox/group/orientation';
import { CheckboxGroupCards } from '@/components/demos/form/checkbox/group/cards';
import { InputBasic, InputFloating, InputPassword, InputTextarea } from '@/components/demos/form/input/basic';
import { InputSizes } from '@/components/demos/form/input/sizes';
import { InputValidation } from '@/components/demos/form/input/validation';
import { InputIcons } from '@/components/demos/form/input/icons';
import { InputAddons } from '@/components/demos/form/input/addons';
import { InputAddonButton } from '@/components/demos/form/input/addon-button';
import { InputAddonSelect } from '@/components/demos/form/input/addon-select';
import { InputPin } from '@/components/demos/form/input/pin';
import { InputDecimal } from '@/components/demos/form/input/decimal';
import { InputFormattedDecimal } from '@/components/demos/form/input/formatted-decimal';
import { InputPhone } from '@/components/demos/form/input/phone';
import { InputTags } from '@/components/demos/form/input/tags';
import { InputTagsLimit } from '@/components/demos/form/input/tags-limit';
import { InputTagsValidate } from '@/components/demos/form/input/tags-validate';
import { InputTagsBlur } from '@/components/demos/form/input/tags-blur';
import { InputDisabled } from '@/components/demos/form/input/disabled';
import { RadioBasic } from '@/components/demos/form/radio/basic';
import { RadioSizes } from '@/components/demos/form/radio/sizes';
import { RadioDisabled } from '@/components/demos/form/radio/disabled';
import { RadioValidation, RadioValidationGroup } from '@/components/demos/form/radio/validation';
import { RadioCardBasic } from '@/components/demos/form/radio/card/basic';
import { RadioCardOrientation } from '@/components/demos/form/radio/card/orientation';
import { RadioCardVariants } from '@/components/demos/form/radio/card/variants';
import { RadioCardIcons } from '@/components/demos/form/radio/card/icons';
import { RadioGroupBasic } from '@/components/demos/form/radio/group/basic';
import { RadioGroupOrientation } from '@/components/demos/form/radio/group/orientation';
import { RadioGroupCards } from '@/components/demos/form/radio/group/cards';
import { RatingBasic } from '@/components/demos/form/rating/basic';
import { RatingSizes } from '@/components/demos/form/rating/sizes';
import { RatingControlled } from '@/components/demos/form/rating/controlled';
import { RatingHover } from '@/components/demos/form/rating/hover';
import { RatingHalf } from '@/components/demos/form/rating/half';
import { RatingReadOnly } from '@/components/demos/form/rating/read-only';
import { RatingCount } from '@/components/demos/form/rating/count';
import { RatingClear } from '@/components/demos/form/rating/clear';
import { RatingIcon } from '@/components/demos/form/rating/icon';
import { RatingEmoji } from '@/components/demos/form/rating/emoji';
import { RatingColors } from '@/components/demos/form/rating/colors';
import { RatingLabel } from '@/components/demos/form/rating/label';
import { RatingDisabled } from '@/components/demos/form/rating/disabled';
import { RatingForm } from '@/components/demos/form/rating/form';
import { RatingTestimonial } from '@/components/demos/form/rating/testimonial';
import { SelectBasic, SelectFloating } from '@/components/demos/form/select/basic';
import { SelectSizes } from '@/components/demos/form/select/sizes';
import { SelectMultiple } from '@/components/demos/form/select/multiple';
import { SelectSelectionCount } from '@/components/demos/form/select/selection-count';
import { SelectDisabled } from '@/components/demos/form/select/disabled';
import { SelectValidation } from '@/components/demos/form/select/validation';
import { SliderBasic } from '@/components/demos/form/slider/basic';
import { SliderSizes } from '@/components/demos/form/slider/sizes';
import { SliderVariants } from '@/components/demos/form/slider/variants';
import { SliderColors } from '@/components/demos/form/slider/colors';
import { SliderValue } from '@/components/demos/form/slider/value';
import { SliderRange } from '@/components/demos/form/slider/range';
import { SliderMinSteps } from '@/components/demos/form/slider/min-steps';
import { SliderCollisions } from '@/components/demos/form/slider/collision';
import { SliderThumbIcon } from '@/components/demos/form/slider/thumb-icon';
import { SliderControlled } from '@/components/demos/form/slider/controlled';
import { SliderChangeEnd } from '@/components/demos/form/slider/change-end';
import { SliderDisabled } from '@/components/demos/form/slider/disabled';
import { SliderValidation } from '@/components/demos/form/slider/validation';
import { SliderSteps } from '@/components/demos/form/slider/steps';
import { SliderAlignment } from '@/components/demos/form/slider/alignment';
import { SliderOrigins } from '@/components/demos/form/slider/origin';
import { SliderMarks } from '@/components/demos/form/slider/marks';
import { SliderMarkLabels } from '@/components/demos/form/slider/mark-labels';
import { SliderVertical } from '@/components/demos/form/slider/vertical';
import { SliderTooltip } from '@/components/demos/form/slider/tooltip';
import { SliderForm } from '@/components/demos/form/slider/form';
import { SwitchBasic } from '@/components/demos/form/switch/basic';
import { SwitchDisabled } from '@/components/demos/form/switch/disabled';
import { SwitchLabel } from '@/components/demos/form/switch/label';
import { SwitchIcons } from '@/components/demos/form/switch/icons';
import { SwitchValidation } from '@/components/demos/form/switch/validation';
import { DatePickerBasic } from '@/components/demos/form/date-picker/basic';
import { DatePickerRange } from '@/components/demos/form/date-picker/range';
import { DatePickerTime } from '@/components/demos/form/date-picker/time';
import { DatePickerClockOnly } from '@/components/demos/form/date-picker/clock-only';
import { DatePickerMin } from '@/components/demos/form/date-picker/min';
import { DatePickerDisabled } from '@/components/demos/form/date-picker/disabled';
import { DatePickerValidation } from '@/components/demos/form/date-picker/validation';
import { TextEditorBasic } from '@/components/demos/form/text-editor/basic';
import { TextEditorToolbar } from '@/components/demos/form/text-editor/toolbar';
import { TextEditorFormatting } from '@/components/demos/form/text-editor/formatting';
import { TextEditorCounter } from '@/components/demos/form/text-editor/counter';
import { TextEditorMentions } from '@/components/demos/form/text-editor/mentions';
import { UploadBasic } from '@/components/demos/form/upload/basic';
import { UploadFiles } from '@/components/demos/form/upload/files';
import { UploadGrid } from '@/components/demos/form/upload/grid';
import { UploadDirection } from '@/components/demos/form/upload/direction';
import { UploadDropzone } from '@/components/demos/form/upload/dropzone';
import { UploadDropzoneFiles } from '@/components/demos/form/upload/dropzone-files';
import { UploadAllowedTypes } from '@/components/demos/form/upload/allowed-types';
import { UploadMaxSize } from '@/components/demos/form/upload/max-size';
import { UploadProgress } from '@/components/demos/form/upload/progress';
import { UploadSizes } from '@/components/demos/form/upload/sizes';
import { UploadDisabled } from '@/components/demos/form/upload/disabled';
import { UploadValidation } from '@/components/demos/form/upload/validation';
import { BadgeBasic } from '@/components/demos/data-display/badge/basic';
import { BadgeOverflow } from '@/components/demos/data-display/badge/overflow';
import { BadgeDot } from '@/components/demos/data-display/badge/dot';
import { BadgeStatus } from '@/components/demos/data-display/badge/status';
import { BadgeStandalone } from '@/components/demos/data-display/badge/standalone';
import { BadgeOffset } from '@/components/demos/data-display/badge/offset';
import { BadgeSizes } from '@/components/demos/data-display/badge/sizes';
import { BadgeDynamic } from '@/components/demos/data-display/badge/dynamic';
import { BadgeClickable } from '@/components/demos/data-display/badge/clickable';
import { BadgeRibbon } from '@/components/demos/data-display/badge/ribbon';
import { BadgeColors } from '@/components/demos/data-display/badge/colors';
import { BadgeIcons } from '@/components/demos/data-display/badge/icons';
import { ChipBasic } from '@/components/demos/data-display/chip/basic';
import { ChipColors } from '@/components/demos/data-display/chip/colors';
import { ChipSizes } from '@/components/demos/data-display/chip/sizes';
import { ChipRadius } from '@/components/demos/data-display/chip/radius';
import { ChipImage } from '@/components/demos/data-display/chip/image';
import { ChipIcons } from '@/components/demos/data-display/chip/icons';
import { ChipDelete } from '@/components/demos/data-display/chip/delete';
import { ChipStatus } from '@/components/demos/data-display/chip/status';
import { ChipFilters } from '@/components/demos/data-display/chip/filters';
import { CardBasic } from '@/components/demos/data-display/card/basic';
import { CardVariants } from '@/components/demos/data-display/card/variants';
import { CardColors } from '@/components/demos/data-display/card/colors';
import { CardStatus } from '@/components/demos/data-display/card/status';
import { CardActions } from '@/components/demos/data-display/card/actions';
import { CardMetrics } from '@/components/demos/data-display/card/metrics';
import { CardTeam } from '@/components/demos/data-display/card/team';
import { CardPricing } from '@/components/demos/data-display/card/pricing';
import { CardActivity } from '@/components/demos/data-display/card/activity';
import { CardImage } from '@/components/demos/data-display/card/image';
import { CardForm } from '@/components/demos/data-display/card/form';
import { PaperBasic } from '@/components/demos/data-display/paper/basic';
import { PaperActions } from '@/components/demos/data-display/paper/actions';
import { PaperElevation } from '@/components/demos/data-display/paper/elevation';
import { DividerBasic } from '@/components/demos/data-display/divider/basic';
import { DividerLabel } from '@/components/demos/data-display/divider/label';
import { DividerVertical } from '@/components/demos/data-display/divider/vertical';
import { DividerVariants } from '@/components/demos/data-display/divider/variants';
import { TypographyBasic } from '@/components/demos/data-display/typography/basic';
import { TypographyTitle } from '@/components/demos/data-display/typography/title';
import { TypographyTitleFontWeight } from '@/components/demos/data-display/typography/title-font-weight';
import { TypographyParagraph } from '@/components/demos/data-display/typography/paragraph';
import { TypographyParagraphFontWeight } from '@/components/demos/data-display/typography/paragraph-font-weight';
import { TypographyBlockquote } from '@/components/demos/data-display/typography/blockquote';
import { TypographyBlockquoteColors } from '@/components/demos/data-display/typography/blockquote-colors';
import { TypographyBlockquoteSizes } from '@/components/demos/data-display/typography/blockquote-sizes';
import { TypographyKbd } from '@/components/demos/data-display/typography/kbd';
import { TypographyKbdColors } from '@/components/demos/data-display/typography/kbd-colors';
import { TypographyKbdSizes } from '@/components/demos/data-display/typography/kbd-sizes';
import { TypographyCode } from '@/components/demos/data-display/typography/code';
import { AvatarBasic } from '@/components/demos/data-display/avatar/basic';
import { AvatarSizes } from '@/components/demos/data-display/avatar/sizes';
import { AvatarStatus } from '@/components/demos/data-display/avatar/status';
import { AvatarGroupDemo } from '@/components/demos/data-display/avatar/group';
import { AccordionBasic } from '@/components/demos/data-display/accordion/basic';
import { AccordionIndicators } from '@/components/demos/data-display/accordion/indicators';
import { AccordionMultiple } from '@/components/demos/data-display/accordion/multiple';
import { EmptyStateBasic } from '@/components/demos/data-display/empty-state/basic';
import { EmptyStateSearch } from '@/components/demos/data-display/empty-state/search';
import { SkeletonBasic } from '@/components/demos/feedback/skeleton/basic';
import { SkeletonComposition } from '@/components/demos/feedback/skeleton/composition';
import { SearchFieldBasic } from '@/components/demos/form/search-field/basic';
import { SearchFieldSizes } from '@/components/demos/form/search-field/sizes';
import { SearchFieldShortcut } from '@/components/demos/form/search-field/shortcut';
import { SearchFieldDisabled } from '@/components/demos/form/search-field/disabled';
import { SegmentedControlBasic } from '@/components/demos/form/segmented-control/basic';
import { SegmentedControlIcons } from '@/components/demos/form/segmented-control/icons';
import { SegmentedControlSizes } from '@/components/demos/form/segmented-control/sizes';
import { TabsBasic } from '@/components/demos/data-display/tabs/basic';
import { TabsClosable } from '@/components/demos/data-display/tabs/closable';
import { TabsIcons } from '@/components/demos/data-display/tabs/icons';
import { TabsVariants } from '@/components/demos/data-display/tabs/variants';
import { TabsVertical } from '@/components/demos/data-display/tabs/vertical';
import { TabsDisabled } from '@/components/demos/data-display/tabs/disabled';
import { TabsResponsive } from '@/components/demos/data-display/tabs/responsive';
import { TimelineBasic } from '@/components/demos/data-display/timeline/basic';
import { TimelineSizes } from '@/components/demos/data-display/timeline/sizes';
import { TimelineVariants } from '@/components/demos/data-display/timeline/variants';
import { TimelineColors } from '@/components/demos/data-display/timeline/colors';
import { TimelineRadius } from '@/components/demos/data-display/timeline/radius';
import { TimelineOpposite } from '@/components/demos/data-display/timeline/opposite';
import { TimelineSide } from '@/components/demos/data-display/timeline/side';
import { TimelineAlternate } from '@/components/demos/data-display/timeline/alternate';
import { TimelineItemSide } from '@/components/demos/data-display/timeline/item-side';
import { TimelineConnector } from '@/components/demos/data-display/timeline/connector';
import { TimelineLastConnector } from '@/components/demos/data-display/timeline/last-connector';
import { TimelineComposition } from '@/components/demos/data-display/timeline/composition';
import { TourBasic } from '@/components/demos/data-display/tour/basic';
import { TourOnce } from '@/components/demos/data-display/tour/once';
import { TourMissing } from '@/components/demos/data-display/tour/missing';
import { TourScroll } from '@/components/demos/data-display/tour/scroll';
import { TransferListBasic } from '@/components/demos/data-display/transfer-list/basic';
import { TransferListTransferMode } from '@/components/demos/data-display/transfer-list/transfer-mode';
import { TransferListRender } from '@/components/demos/data-display/transfer-list/render';
import { TransferListActions } from '@/components/demos/data-display/transfer-list/actions';
import { TransferListIcons } from '@/components/demos/data-display/transfer-list/icons';
import { TransferListVisibility } from '@/components/demos/data-display/transfer-list/visibility';
import { TransferListDisabled } from '@/components/demos/data-display/transfer-list/disabled';
import { TransferListTexts } from '@/components/demos/data-display/transfer-list/texts';
import { TreeViewBasic } from '@/components/demos/data-display/tree-view/basic';
import { TreeViewSizes } from '@/components/demos/data-display/tree-view/sizes';
import { TreeViewVariants } from '@/components/demos/data-display/tree-view/variants';
import { TreeViewColors } from '@/components/demos/data-display/tree-view/colors';
import { TreeViewDisabled } from '@/components/demos/data-display/tree-view/disabled';
import { TreeViewControlled } from '@/components/demos/data-display/tree-view/controlled';
import { TreeViewExpandOn } from '@/components/demos/data-display/tree-view/expand-on';
import { TreeViewIcons } from '@/components/demos/data-display/tree-view/icons';
import { TreeViewIndent } from '@/components/demos/data-display/tree-view/indent';
import { TreeViewAsync } from '@/components/demos/data-display/tree-view/async';
import { TreeViewSearch } from '@/components/demos/data-display/tree-view/search';
import { TreeViewExpandAll } from '@/components/demos/data-display/tree-view/expand-all';
import { TreeViewLinks } from '@/components/demos/data-display/tree-view/links';
import { TreeViewMultiple } from '@/components/demos/data-display/tree-view/multiple';
import { TreeViewCheckbox } from '@/components/demos/data-display/tree-view/checkbox';
import { TreeViewMutation } from '@/components/demos/data-display/tree-view/mutation';
import { AlertBasic } from '@/components/demos/feedback/alert/basic';
import { AlertStatus } from '@/components/demos/feedback/alert/status';
import { AlertHeading } from '@/components/demos/feedback/alert/heading';
import { AlertVariants } from '@/components/demos/feedback/alert/variants';
import { AlertEmphasize } from '@/components/demos/feedback/alert/emphasize';
import { AlertLists } from '@/components/demos/feedback/alert/lists';
import { AlertChildren } from '@/components/demos/feedback/alert/children';
import { AlertRadius } from '@/components/demos/feedback/alert/radius';
import { AlertIcons } from '@/components/demos/feedback/alert/icons';
import { AlertBar } from '@/components/demos/feedback/alert/bar';
import { DrawerBasic } from '@/components/demos/feedback/drawer/basic';
import { DrawerSize } from '@/components/demos/feedback/drawer/size';
import { DrawerTabs } from '@/components/demos/feedback/drawer/tabs';
import { DrawerFreeContent } from '@/components/demos/feedback/drawer/free-content';
import { DrawerClose } from '@/components/demos/feedback/drawer/close';
import { DrawerRadius } from '@/components/demos/feedback/drawer/radius';
import { DrawerPlacement } from '@/components/demos/feedback/drawer/placement';
import { ModalBasic } from '@/components/demos/feedback/modal/basic';
import { ModalSize } from '@/components/demos/feedback/modal/size';
import { ModalFooter } from '@/components/demos/feedback/modal/footer';
import { ModalClose } from '@/components/demos/feedback/modal/close';
import { ModalClosePopover } from '@/components/demos/feedback/modal/close-popover';
import { PopoverBasic } from '@/components/demos/feedback/popover/basic';
import { PopoverTitle } from '@/components/demos/feedback/popover/title';
import { PopoverContent } from '@/components/demos/feedback/popover/content';
import { PopoverConfirmation } from '@/components/demos/feedback/popover/confirmation';
import { PopoverFullWidth } from '@/components/demos/feedback/popover/full-width';
import { PopoverLongContent } from '@/components/demos/feedback/popover/long-content';
import { PopoverKeyboard } from '@/components/demos/feedback/popover/keyboard';
import { PopoverResponsive } from '@/components/demos/feedback/popover/responsive';
import { PopoverDelete } from '@/components/demos/feedback/popover/delete';
import { PopupConfirmBasic } from '@/components/demos/feedback/popup-confirm/basic';
import { PopupConfirmStatus } from '@/components/demos/feedback/popup-confirm/status';
import { PopupConfirmDelete } from '@/components/demos/feedback/popup-confirm/delete';
import { PopupConfirmCustomButtons } from '@/components/demos/feedback/popup-confirm/custom-buttons';
import { PopupConfirmResult } from '@/components/demos/feedback/popup-confirm/result';
import { PopupConfirmLongMessage } from '@/components/demos/feedback/popup-confirm/long-message';
import { PopupConfirmHook } from '@/components/demos/feedback/popup-confirm/hook';
import { NotificationBasic } from '@/components/demos/feedback/notification/basic';
import { NotificationStatus } from '@/components/demos/feedback/notification/status';
import { NotificationDirection } from '@/components/demos/feedback/notification/direction';
import { NotificationDuration } from '@/components/demos/feedback/notification/duration';
import { NotificationStack } from '@/components/demos/feedback/notification/stack';
import { NotificationPromise } from '@/components/demos/feedback/notification/promise';
import { NotificationHook } from '@/components/demos/feedback/notification/hook';
import { SpinnerBasic } from '@/components/demos/feedback/spinner/basic';
import { ToggleTipBasic } from '@/components/demos/feedback/toggle-tip/basic';
import { ToggleTipTrigger } from '@/components/demos/feedback/toggle-tip/trigger';
import { ToggleTipSizes } from '@/components/demos/feedback/toggle-tip/sizes';
import { ToggleTipDirections } from '@/components/demos/feedback/toggle-tip/directions';
import { ToggleTipArrow } from '@/components/demos/feedback/toggle-tip/arrow';
import { ToggleTipGap } from '@/components/demos/feedback/toggle-tip/gap';
import { ToggleTipRichContent } from '@/components/demos/feedback/toggle-tip/rich-content';
import { ToggleTipControlled } from '@/components/demos/feedback/toggle-tip/controlled';
import { ToggleTipCloseOnEscape } from '@/components/demos/feedback/toggle-tip/close-on-escape';
import { ToggleTipCloseOnOutside } from '@/components/demos/feedback/toggle-tip/close-on-outside';
import { ToggleTipFocus } from '@/components/demos/feedback/toggle-tip/focus';
import { ToggleTipIcon } from '@/components/demos/feedback/toggle-tip/icon';
import { ToggleTipForm } from '@/components/demos/feedback/toggle-tip/form';
import { ToggleTipModal } from '@/components/demos/feedback/toggle-tip/modal';
import { TooltipBasic } from '@/components/demos/feedback/tooltip/basic';
import { TooltipDirections } from '@/components/demos/feedback/tooltip/directions';
import { TooltipLongText, TooltipMultiple } from '@/components/demos/feedback/tooltip/content';
import {
  TooltipButton,
  TooltipIcon,
  TooltipForm,
  TooltipRealWorld,
} from '@/components/demos/feedback/tooltip/examples';
import { TooltipKeyboard } from '@/components/demos/feedback/tooltip/keyboard';
import { TooltipResponsive } from '@/components/demos/feedback/tooltip/responsive';
import { BreadcrumbBasic, BreadcrumbCurrent } from '@/components/demos/navigation/breadcrumb/basic';
import { BreadcrumbSeparator } from '@/components/demos/navigation/breadcrumb/separator';
import {
  BreadcrumbIcon,
  BreadcrumbClickable,
  BreadcrumbAction,
  BreadcrumbCustom,
  BreadcrumbMenu,
  BreadcrumbRealWorld,
} from '@/components/demos/navigation/breadcrumb/examples';
import { BreadcrumbLong, BreadcrumbResponsive } from '@/components/demos/navigation/breadcrumb/overflow';
import { MenuBasic } from '@/components/demos/navigation/menu/basic';
import { MenuVariants } from '@/components/demos/navigation/menu/variants';
import { MenuNested } from '@/components/demos/navigation/menu/nested';
import { MenuSelected } from '@/components/demos/navigation/menu/selected';
import { MenuLocked } from '@/components/demos/navigation/menu/locked';
import { MenuRealWorld, MenuKeyboard } from '@/components/demos/navigation/menu/examples';
import { PaginationBasic } from '@/components/demos/navigation/pagination/basic';
import {
  PaginationPageSize,
  PaginationCurrent,
  PaginationMany,
  PaginationLarge,
  PaginationEmpty,
  PaginationSingle,
  PaginationResponsive,
  PaginationTotal,
  PaginationQuickJump,
  PaginationLoading,
} from '@/components/demos/navigation/pagination/examples';
import { PaginationPlayground } from '@/components/demos/navigation/pagination/playground';
import { PaginationKeyboard } from '@/components/demos/navigation/pagination/keyboard';
import { StepsBasic } from '@/components/demos/navigation/steps/basic';
import { StepsValidation } from '@/components/demos/navigation/steps/validation';
import { StepsAutomatic } from '@/components/demos/navigation/steps/automatic';
import { StepsLocale } from '@/components/demos/navigation/steps/locale';
import { StepsThemeHorizontal, StepsThemeVertical } from '@/components/demos/navigation/steps/theme';
import { StepsIconsHorizontal, StepsIconsVertical } from '@/components/demos/navigation/steps/icons';
import { StepsKeyboard, StepsResponsive, StepsVertical } from '@/components/demos/navigation/steps/examples';
import { WizardBasic } from '@/components/demos/navigation/wizard/basic';
import { WizardValidation } from '@/components/demos/navigation/wizard/validation';
import { WizardDrawer } from '@/components/demos/navigation/wizard/drawer';
import { WizardLocale, WizardEmpty } from '@/components/demos/navigation/wizard/locale';
import { WizardKeyboard } from '@/components/demos/navigation/wizard/keyboard';
import { SpinnerSizes } from '@/components/demos/feedback/spinner/sizes';
import { SpinnerStatus } from '@/components/demos/feedback/spinner/status';
import { SpinnerLabel } from '@/components/demos/feedback/spinner/label';
import { LoadingBasic } from '@/components/demos/feedback/loading/basic';
import { LoadingHook } from '@/components/demos/feedback/loading/hook';
import { LoadingAsync } from '@/components/demos/feedback/loading/async';
import { ProgressBasic } from '@/components/demos/feedback/progress/basic';
import {
  ProgressZero,
  ProgressComplete,
  ProgressValues,
  ProgressEdge,
} from '@/components/demos/feedback/progress/values';
import { ProgressStatus } from '@/components/demos/feedback/progress/status';
import { ProgressColors } from '@/components/demos/feedback/progress/explicit';
import { ProgressVisibleValue } from '@/components/demos/feedback/progress/visible-value';
import { ProgressReverse } from '@/components/demos/feedback/progress/reverse';
import { ProgressUpload } from '@/components/demos/feedback/progress/upload';
import { ProgressSizes } from '@/components/demos/feedback/progress/sizes';
import {
  ProgressCircle,
  ProgressCircleSizes,
  ProgressCircleColors,
} from '@/components/demos/feedback/progress/circle';
import { GridBasic } from '@/components/demos/layout/grid-system/basic';
import { GridFlex } from '@/components/demos/layout/grid-system/flex';
import { CssGrid } from '@/components/demos/layout/grid-system/grid';
import { GridColSpan } from '@/components/demos/layout/grid-system/col-span';
import { GridRowSpan } from '@/components/demos/layout/grid-system/row-span';
import { GridColumns } from '@/components/demos/layout/grid-system/columns';
import { GridBox } from '@/components/demos/layout/grid-system/box';
import { DnDBasic } from '@/components/demos/data-display/dnd/basic';
import { DnDHandle } from '@/components/demos/data-display/dnd/handle';
import { DnDDisabled } from '@/components/demos/data-display/dnd/disabled';
import { DnDColors } from '@/components/demos/data-display/dnd/colors';
import { DiagramBasic } from '@/components/demos/data-display/diagram/basic';
import { DiagramReadOnly } from '@/components/demos/data-display/diagram/read-only';
import { DiagramConnect } from '@/components/demos/data-display/diagram/connect';
import { DiagramDisconnect } from '@/components/demos/data-display/diagram/disconnect';
import { DiagramWithDnD } from '@/components/demos/data-display/diagram/with-dnd';
import { TableBasic } from '@/components/demos/data-display/table/basic';
import { TableSearchable } from '@/components/demos/data-display/table/searchable';
import { TableFilters } from '@/components/demos/data-display/table/filters';
import { TableSorting } from '@/components/demos/data-display/table/sorting';
import { TablePagination } from '@/components/demos/data-display/table/pagination';
import { TableSelections } from '@/components/demos/data-display/table/selections';
import { TableRender } from '@/components/demos/data-display/table/render';
import { TableEditable } from '@/components/demos/data-display/table/editable';
import { TableDnd } from '@/components/demos/data-display/table/dnd';
import { TableGroups } from '@/components/demos/data-display/table/groups';
import { TableSticky } from '@/components/demos/data-display/table/sticky';
import { TableColumns } from '@/components/demos/data-display/table/columns';
import { TableActions } from '@/components/demos/data-display/table/actions';
import { TableNested } from '@/components/demos/data-display/table/nested';
import { TableSubrows } from '@/components/demos/data-display/table/subrows';
import { TableSubrowsAutoOpen } from '@/components/demos/data-display/table/subrows-auto-open';
import { TableRowTone } from '@/components/demos/data-display/table/row-tone';
import { TableRowClick } from '@/components/demos/data-display/table/row-click';
import { TableServer } from '@/components/demos/data-display/table/server';
import { CalendarBasic } from '@/components/demos/data-display/calendar/basic';
import { CalendarOverlapping } from '@/components/demos/data-display/calendar/overlapping';
import { CalendarLocale } from '@/components/demos/data-display/calendar/locale';
import { KanbanBoardBasic } from '@/components/demos/data-display/kanban-board/basic';
import { KanbanBoardFilters } from '@/components/demos/data-display/kanban-board/filter';
import { KanbanBoardLoading } from '@/components/demos/data-display/kanban-board/loading';
import { KanbanBoardLazyLoad } from '@/components/demos/data-display/kanban-board/lazy-load';
import { GanttBasic } from '@/components/demos/charts/gantt/basic';
import { GanttProductionPlanning } from '@/components/demos/charts/gantt/production-planning';
import { GanttResourcePlanning } from '@/components/demos/charts/gantt/resource-planning';
import { GanttDependencies } from '@/components/demos/charts/gantt/dependencies';
import { GanttPlannedVsActual } from '@/components/demos/charts/gantt/planned-vs-actual';
import { GanttLargeDataset } from '@/components/demos/charts/gantt/large-dataset';
import { PieBasic } from '@/components/demos/charts/pie/basic';
import { PieSize } from '@/components/demos/charts/pie/size';
import { LayoutBasic } from '@/components/demos/layout/layout/basic';
import { LayoutStructureTop, LayoutStructureHeaderSider, LayoutStructureHeaderSiderRight, LayoutStructureSide } from '@/components/demos/layout/layout/structures';
import { LayoutHeaderContentFooter } from '@/components/demos/layout/layout/header-content-footer';
import { LayoutHeaderSider } from '@/components/demos/layout/layout/header-sider';
import { LayoutTheme } from '@/components/demos/layout/layout/theme';
import { LayoutSelectedColors } from '@/components/demos/layout/layout/selected-colors';
import { LayoutHeaderActions } from '@/components/demos/layout/layout/header-actions';
import { LayoutCollapsed } from '@/components/demos/layout/layout/collapsed';
import { LayoutCustomTrigger } from '@/components/demos/layout/layout/custom-trigger';
import { LayoutOverlay } from '@/components/demos/layout/layout/overlay';
import { LayoutResponsive } from '@/components/demos/layout/layout/responsive';
import { LayoutFixedHeader } from '@/components/demos/layout/layout/fixed-header';
import { LayoutFixedSider } from '@/components/demos/layout/layout/fixed-sider';
import { LayoutFullWidth } from '@/components/demos/layout/layout/full-width';
import { SplitterBasic } from '@/components/demos/layout/splitter/basic';
import { SplitterVertical } from '@/components/demos/layout/splitter/vertical';
import { SplitterMultiple } from '@/components/demos/layout/splitter/multiple';
import { SplitterLimits } from '@/components/demos/layout/splitter/limits';
import { SplitterUnits } from '@/components/demos/layout/splitter/units';
import { SplitterCollapsible } from '@/components/demos/layout/splitter/collapsible';
import { SplitterControlled } from '@/components/demos/layout/splitter/controlled';
import { SplitterNested } from '@/components/demos/layout/splitter/nested';
import { SplitterHandle } from '@/components/demos/layout/splitter/handle';
import { SplitterColors } from '@/components/demos/layout/splitter/colors';
import { SplitterDisabled } from '@/components/demos/layout/splitter/disabled';
import { SplitterReset } from '@/components/demos/layout/splitter/reset';
import { SplitterStorage } from '@/components/demos/layout/splitter/storage';
import { SplitterConditional } from '@/components/demos/layout/splitter/conditional';
import { SplitterDynamic } from '@/components/demos/layout/splitter/dynamic';
import { SplitterWorkspace } from '@/components/demos/layout/splitter/workspace';

export const mdxComponents = {
  pre: CodeBlock,
  Example,
  Preview,
  PrimitivePalette,
  SemanticColors,
  SpaceScale,
  RadiusScale,
  StrokeScale,
  FontTokens,
  TypeStyles,
  EffectTokens,
  IconGallery,
  Cards,
  Card,
  ButtonBasic,
  ButtonVariants,
  ButtonSizes,
  ButtonRadius,
  ButtonShapes,
  ButtonIcons,
  ButtonFullWidth,
  ButtonAlign,
  ButtonDisabled,
  ButtonLoading,
  ButtonLoadingSpinner,
  ButtonPosition,
  ButtonActionBasic,
  ButtonSplitBasic,
  ButtonGroupBasic,
  ButtonGroupVariants,
  CheckboxBasic,
  CheckboxSizes,
  CheckboxDisabled,
  CheckboxValidation,
  CheckboxValidationGroup,
  CheckboxCardBasic,
  CheckboxCardOrientation,
  CheckboxCardVariants,
  CheckboxCardIcons,
  CheckboxGroupBasic,
  CheckboxGroupOrientation,
  CheckboxGroupCards,
  InputBasic,
  InputFloating,
  InputTextarea,
  InputPassword,
  InputSizes,
  InputValidation,
  InputIcons,
  InputAddons,
  InputAddonButton,
  InputAddonSelect,
  InputPin,
  InputDecimal,
  InputFormattedDecimal,
  InputPhone,
  InputTags,
  InputTagsLimit,
  InputTagsValidate,
  InputTagsBlur,
  InputDisabled,
  RadioBasic,
  RadioSizes,
  RadioDisabled,
  RadioValidation,
  RadioValidationGroup,
  RadioCardBasic,
  RadioCardOrientation,
  RadioCardVariants,
  RadioCardIcons,
  RadioGroupBasic,
  RadioGroupOrientation,
  RadioGroupCards,
  RatingBasic,
  RatingSizes,
  RatingControlled,
  RatingHover,
  RatingHalf,
  RatingReadOnly,
  RatingCount,
  RatingClear,
  RatingIcon,
  RatingEmoji,
  RatingColors,
  RatingLabel,
  RatingDisabled,
  RatingForm,
  RatingTestimonial,
  SelectBasic,
  SelectFloating,
  SelectSizes,
  SelectMultiple,
  SelectSelectionCount,
  SelectDisabled,
  SelectValidation,
  SliderBasic,
  SliderSizes,
  SliderVariants,
  SliderColors,
  SliderValue,
  SliderRange,
  SliderMinSteps,
  SliderCollisions,
  SliderThumbIcon,
  SliderControlled,
  SliderChangeEnd,
  SliderDisabled,
  SliderValidation,
  SliderSteps,
  SliderAlignment,
  SliderOrigins,
  SliderMarks,
  SliderMarkLabels,
  SliderVertical,
  SliderTooltip,
  SliderForm,
  SwitchBasic,
  SwitchDisabled,
  SwitchLabel,
  SwitchIcons,
  SwitchValidation,
  DatePickerBasic,
  DatePickerRange,
  DatePickerTime,
  DatePickerClockOnly,
  DatePickerMin,
  DatePickerDisabled,
  DatePickerValidation,
  TextEditorBasic,
  TextEditorToolbar,
  TextEditorFormatting,
  TextEditorCounter,
  TextEditorMentions,
  UploadBasic,
  UploadFiles,
  UploadGrid,
  UploadDirection,
  UploadDropzone,
  UploadDropzoneFiles,
  UploadAllowedTypes,
  UploadMaxSize,
  UploadProgress,
  UploadSizes,
  UploadDisabled,
  UploadValidation,
  BadgeBasic,
  BadgeOverflow,
  BadgeDot,
  BadgeStatus,
  BadgeStandalone,
  BadgeOffset,
  BadgeSizes,
  BadgeDynamic,
  BadgeClickable,
  BadgeRibbon,
  BadgeColors,
  BadgeIcons,
  ChipBasic,
  ChipColors,
  ChipSizes,
  ChipRadius,
  ChipImage,
  ChipIcons,
  ChipDelete,
  ChipStatus,
  ChipFilters,
  CardBasic,
  CardVariants,
  CardColors,
  CardStatus,
  CardActions,
  CardMetrics,
  CardTeam,
  CardPricing,
  CardActivity,
  CardImage,
  CardForm,
  PaperBasic,
  PaperActions,
  PaperElevation,
  DividerBasic,
  DividerLabel,
  DividerVertical,
  DividerVariants,
  TypographyBasic,
  TypographyTitle,
  TypographyTitleFontWeight,
  TypographyParagraph,
  TypographyParagraphFontWeight,
  TypographyBlockquote,
  TypographyBlockquoteColors,
  TypographyBlockquoteSizes,
  TypographyKbd,
  TypographyKbdColors,
  TypographyKbdSizes,
  TypographyCode,
  AvatarBasic,
  AvatarSizes,
  AvatarStatus,
  AvatarGroupDemo,
  AccordionBasic,
  AccordionIndicators,
  AccordionMultiple,
  EmptyStateBasic,
  EmptyStateSearch,
  SkeletonBasic,
  SkeletonComposition,
  SearchFieldBasic,
  SearchFieldSizes,
  SearchFieldShortcut,
  SearchFieldDisabled,
  SegmentedControlBasic,
  SegmentedControlIcons,
  SegmentedControlSizes,
  TabsBasic,
  TabsClosable,
  TabsIcons,
  TabsVariants,
  TabsVertical,
  TabsDisabled,
  TabsResponsive,
  TimelineBasic,
  TimelineSizes,
  TimelineVariants,
  TimelineColors,
  TimelineRadius,
  TimelineOpposite,
  TimelineSide,
  TimelineAlternate,
  TimelineItemSide,
  TimelineConnector,
  TimelineLastConnector,
  TimelineComposition,
  TourBasic,
  TourOnce,
  TourMissing,
  TourScroll,
  TransferListBasic,
  TransferListTransferMode,
  TransferListRender,
  TransferListActions,
  TransferListIcons,
  TransferListVisibility,
  TransferListDisabled,
  TransferListTexts,
  TreeViewBasic,
  TreeViewSizes,
  TreeViewVariants,
  TreeViewColors,
  TreeViewDisabled,
  TreeViewControlled,
  TreeViewExpandOn,
  TreeViewIcons,
  TreeViewIndent,
  TreeViewAsync,
  TreeViewSearch,
  TreeViewExpandAll,
  TreeViewLinks,
  TreeViewMultiple,
  TreeViewCheckbox,
  TreeViewMutation,
  AlertBasic,
  AlertStatus,
  AlertHeading,
  AlertVariants,
  AlertEmphasize,
  AlertLists,
  AlertChildren,
  AlertRadius,
  AlertIcons,
  AlertBar,
  DrawerBasic,
  DrawerSize,
  DrawerTabs,
  DrawerFreeContent,
  DrawerClose,
  DrawerRadius,
  DrawerPlacement,
  ModalBasic,
  ModalSize,
  ModalFooter,
  ModalClose,
  ModalClosePopover,
  PopoverBasic,
  PopoverTitle,
  PopoverContent,
  PopoverConfirmation,
  PopoverFullWidth,
  PopoverLongContent,
  PopoverKeyboard,
  PopoverResponsive,
  PopoverDelete,
  PopupConfirmBasic,
  PopupConfirmStatus,
  PopupConfirmDelete,
  PopupConfirmCustomButtons,
  PopupConfirmResult,
  PopupConfirmLongMessage,
  PopupConfirmHook,
  NotificationBasic,
  NotificationStatus,
  NotificationDirection,
  NotificationDuration,
  NotificationStack,
  NotificationPromise,
  NotificationHook,
  SpinnerBasic,
  SpinnerSizes,
  SpinnerStatus,
  SpinnerLabel,
  LoadingBasic,
  LoadingHook,
  LoadingAsync,
  ToggleTipBasic,
  ToggleTipTrigger,
  ToggleTipSizes,
  ToggleTipDirections,
  ToggleTipArrow,
  ToggleTipGap,
  ToggleTipRichContent,
  ToggleTipControlled,
  ToggleTipCloseOnEscape,
  ToggleTipCloseOnOutside,
  ToggleTipFocus,
  ToggleTipIcon,
  ToggleTipForm,
  ToggleTipModal,
  TooltipBasic,
  TooltipDirections,
  TooltipLongText,
  TooltipMultiple,
  TooltipButton,
  TooltipIcon,
  TooltipForm,
  TooltipRealWorld,
  TooltipKeyboard,
  TooltipResponsive,
  BreadcrumbBasic,
  BreadcrumbCurrent,
  BreadcrumbSeparator,
  BreadcrumbIcon,
  BreadcrumbClickable,
  BreadcrumbAction,
  BreadcrumbCustom,
  BreadcrumbMenu,
  BreadcrumbRealWorld,
  BreadcrumbLong,
  BreadcrumbResponsive,
  MenuBasic,
  MenuVariants,
  MenuNested,
  MenuSelected,
  MenuLocked,
  MenuRealWorld,
  MenuKeyboard,
  PaginationBasic,
  PaginationPageSize,
  PaginationCurrent,
  PaginationMany,
  PaginationLarge,
  PaginationEmpty,
  PaginationSingle,
  PaginationResponsive,
  PaginationTotal,
  PaginationQuickJump,
  PaginationLoading,
  PaginationPlayground,
  PaginationKeyboard,
  StepsBasic,
  StepsValidation,
  StepsAutomatic,
  StepsLocale,
  StepsThemeHorizontal,
  StepsThemeVertical,
  StepsIconsHorizontal,
  StepsIconsVertical,
  StepsKeyboard,
  StepsResponsive,
  StepsVertical,
  WizardBasic,
  WizardValidation,
  WizardDrawer,
  WizardLocale,
  WizardEmpty,
  WizardKeyboard,
  ProgressBasic,
  ProgressZero,
  ProgressComplete,
  ProgressValues,
  ProgressEdge,
  ProgressStatus,
  ProgressColors,
  ProgressVisibleValue,
  ProgressReverse,
  ProgressUpload,
  ProgressSizes,
  ProgressCircle,
  ProgressCircleSizes,
  ProgressCircleColors,
  GridBasic,
  GridFlex,
  CssGrid,
  GridColSpan,
  GridRowSpan,
  GridColumns,
  GridBox,
  DnDBasic,
  DnDHandle,
  DnDDisabled,
  DnDColors,
  DiagramBasic,
  DiagramReadOnly,
  DiagramConnect,
  DiagramDisconnect,
  DiagramWithDnD,
  TableBasic,
  TableSearchable,
  TableFilters,
  TableSorting,
  TablePagination,
  TableSelections,
  TableRender,
  TableEditable,
  TableDnd,
  TableGroups,
  TableSticky,
  TableColumns,
  TableActions,
  TableNested,
  TableSubrows,
  TableSubrowsAutoOpen,
  TableRowTone,
  TableRowClick,
  TableServer,
  CalendarBasic,
  CalendarOverlapping,
  CalendarLocale,
  KanbanBoardBasic,
  KanbanBoardFilters,
  KanbanBoardLazyLoad,
  KanbanBoardLoading,
  GanttBasic,
  GanttProductionPlanning,
  GanttResourcePlanning,
  GanttDependencies,
  GanttPlannedVsActual,
  GanttLargeDataset,
  PieBasic,
  PieSize,
  LayoutBasic,
  LayoutStructureTop,
  LayoutStructureHeaderSider,
  LayoutStructureHeaderSiderRight,
  LayoutStructureSide,
  LayoutHeaderContentFooter,
  LayoutHeaderSider,
  LayoutTheme,
  LayoutSelectedColors,
  LayoutHeaderActions,
  LayoutCollapsed,
  LayoutCustomTrigger,
  LayoutOverlay,
  LayoutResponsive,
  LayoutFixedHeader,
  LayoutFixedSider,
  LayoutFullWidth,
  SplitterBasic,
  SplitterVertical,
  SplitterMultiple,
  SplitterLimits,
  SplitterUnits,
  SplitterCollapsible,
  SplitterControlled,
  SplitterNested,
  SplitterHandle,
  SplitterColors,
  SplitterDisabled,
  SplitterReset,
  SplitterStorage,
  SplitterConditional,
  SplitterDynamic,
  SplitterWorkspace,
};
