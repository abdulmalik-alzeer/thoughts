// Strings for the app's own right-click menus (round 0.7.7): text (lib/textMenu.ts), a chat
// (views/chat/chatMenu.ts) and choosing a sidebar icon straight from the menu (App.svelte).
export default {
  en: {
    'ctx.textMenu': 'Text actions',
    'ctx.cut': 'Cut', 'ctx.copy': 'Copy', 'ctx.paste': 'Paste', 'ctx.all': 'Select all', 'ctx.copyLink': 'Copy link',
    'ctx.copyFailed': 'Could not copy. Select the text and press ⌘C or Ctrl+C.',
    'ctx.pasteFailed': 'Could not read what you copied. Press ⌘V or Ctrl+V to paste.',
    'ctx.chat.menu': 'Actions for the chat “{title}”',
    'ctx.chat.open': 'Open',
    'ctx.chat.share': 'Copy to share',
    'ctx.chat.exportFailed': 'Could not take the chat out',
    'ctx.icon.set': '“{name}” has a new icon.',
    'ctx.icon.usual': '“{name}” has its usual icon again.',
  },
  ar: {
    'ctx.textMenu': 'إجراءات النص',
    'ctx.cut': 'قص', 'ctx.copy': 'نسخ', 'ctx.paste': 'لصق', 'ctx.all': 'تحديد الكل', 'ctx.copyLink': 'نسخ الرابط',
    'ctx.copyFailed': 'تعذّر النسخ. حدّد النص واضغط ⌘C أو Ctrl+C.',
    'ctx.pasteFailed': 'تعذّرت قراءة ما نسختَه. اضغط ⌘V أو Ctrl+V للصق.',
    'ctx.chat.menu': 'إجراءات المحادثة «{title}»',
    'ctx.chat.open': 'فتح',
    'ctx.chat.share': 'نسخ للمشاركة',
    'ctx.chat.exportFailed': 'تعذّر إخراج المحادثة',
    'ctx.icon.set': 'أصبحت لـ«{name}» أيقونة جديدة.',
    'ctx.icon.usual': 'عادت لـ«{name}» أيقونتها المعتادة.',
  },
};
