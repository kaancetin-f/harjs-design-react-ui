import Avatar from "./Avatar";
import AvatarGroup from "./group";

type AvatarComponent = typeof Avatar & { Group: typeof AvatarGroup };

const AvatarBase = Avatar as AvatarComponent;
AvatarBase.Group = AvatarGroup;

export default AvatarBase;
