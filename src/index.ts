import "./assets/css/core/har-core.css";

// Form Elements
import Button from "./components/form/button";
import ButtonAction from "./components/form/button/action";
import ButtonGroup from "./components/form/button/group";
import ButtonSplit from "./components/form/button/split";
import Checkbox from "./components/form/checkbox";
import CheckboxCard from "./components/form/checkbox/card";
import CheckboxGroup from "./components/form/checkbox/group";
import DatePicker from "./components/form/date-picker";
import Input from "./components/form/input";
import Radio from "./components/form/radio";
import RadioCard from "./components/form/radio/card";
import RadioGroup from "./components/form/radio/group";
import Rating from "./components/form/rating";
import SearchField from "./components/form/search-field";
import SegmentedControl from "./components/form/segmented-control";
import Select from "./components/form/select";
import Slider from "./components/form/slider";
import Switch from "./components/form/switch";
import TextEditor from "./components/form/text-editor";
import Upload from "./components/form/upload";

// Charts
import Gantt from "./components/charts/gantt";
import Pie from "./components/charts/pie";

// Data Display
import Accordion from "./components/data-display/accordion";
import Avatar from "./components/data-display/avatar";
import Badge from "./components/data-display/badge";
import Calendar from "./components/data-display/calendar";
import Card from "./components/data-display/card";
import Chip from "./components/data-display/chip";
import Diagram from "./components/data-display/diagram/index";
import Divider from "./components/data-display/divider";
import DnD from "./components/data-display/dnd";
import EmptyState from "./components/data-display/empty-state";
import KanbanBoard from "./components/data-display/kanban-board";
import Paper from "./components/data-display/paper";
import Table from "./components/data-display/table";
import Tabs from "./components/data-display/tabs";
import Timeline from "./components/data-display/timeline";
import Tour from "./components/data-display/tour";
import TransferList from "./components/data-display/transfer-list";
import TreeView from "./components/data-display/tree-view";
import Typography from "./components/data-display/typography";

// Feedback
import Alert from "./components/feedback/alert";
import Drawer from "./components/feedback/drawer";
import Modal from "./components/feedback/modal";
import Notification from "./components/feedback/notification";
import Popover from "./components/feedback/popover";
import Progress from "./components/feedback/progress";
import Skeleton from "./components/feedback/skeleton";
import Spinner from "./components/feedback/spinner";
import Loading from "./components/feedback/loading";
import PopupConfirm from "./components/feedback/popup-confirm";
import ToggleTip from "./components/feedback/toggle-tip";
import Tooltip from "./components/feedback/tooltip";
import Wizard from "./components/navigation/wizard";

// Navigation
import Breadcrumb from "./components/navigation/breadcrumb";
import Menu from "./components/navigation/menu";
import Pagination from "./components/navigation/pagination";
import Steps from "./components/navigation/steps";

// Layout
import GridSystem from "./components/layout/grid-system";
import Layout from "./components/layout/layout";
import Splitter, { useSplitter } from "./components/layout/splitter";

import Icon from "./components/icons";

// Providers / hooks
import {
  ConfigProvider,
  NotificationProvider,
  LoadingProvider,
} from "./libs/core/application/contexts";
import { useLayout, useNotification, useConfirm, useLoading } from "./libs/core/application/hooks";

export {
  // Form Elements
  Button,
  ButtonAction,
  ButtonGroup,
  ButtonSplit,
  Checkbox,
  CheckboxCard,
  CheckboxGroup,
  DatePicker,
  Input,
  Radio,
  RadioCard,
  RadioGroup,
  Rating,
  SearchField,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  TextEditor,
  Upload,

  // Charts
  Gantt,
  Pie,

  // Data Display
  Accordion,
  Avatar,
  Badge,
  Calendar,
  Card,
  Chip,
  Diagram,
  Divider,
  DnD,
  EmptyState,
  KanbanBoard,
  Paper,
  Table,
  Tabs,
  Timeline,
  Tour,
  TransferList,
  TreeView,
  Typography,

  // Feedback
  Alert,
  Drawer,
  Modal,
  Notification,
  Popover,
  Progress,
  Skeleton,
  Spinner,
  Loading,
  PopupConfirm,
  ToggleTip,
  Tooltip,
  Wizard,

  // Navigation
  Breadcrumb,
  Menu,
  Pagination,
  Steps,

  // Layout
  GridSystem,
  Layout,
  Splitter,

  // Icons
  Icon,

  // Providers / hooks
  ConfigProvider,
  NotificationProvider,
  LoadingProvider,
  useLayout,
  useNotification,
  useConfirm,
  useLoading,
  useSplitter,
};
