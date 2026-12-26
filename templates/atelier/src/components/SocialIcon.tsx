import {
  Instagram, Youtube, Twitter, Linkedin, Github, Facebook, Music, Camera, Globe,
  Mail, Twitch, Dribbble, MessageCircle, Send, Link as LinkIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const BY_NAME: Array<[RegExp, LucideIcon]> = [
  [/insta/i, Instagram], [/youtu/i, Youtube], [/twitter|^x$|x\.com/i, Twitter],
  [/linkedin/i, Linkedin], [/github/i, Github], [/facebook|fb\./i, Facebook],
  [/tiktok|music|spotify|soundcloud/i, Music], [/snap|camera|behance|flickr/i, Camera],
  [/twitch/i, Twitch], [/dribbble/i, Dribbble], [/whatsapp|discord/i, MessageCircle],
  [/telegram/i, Send], [/mail/i, Mail], [/web|site|globe|blog/i, Globe],
];

export function SocialIcon({ name, url, size = 18 }: { name: string; url?: string; size?: number }) {
  const hay = `${name} ${url ?? ''}`;
  const Icon = BY_NAME.find(([re]) => re.test(hay))?.[1] ?? LinkIcon;
  return <Icon size={size} aria-hidden="true" />;
}
