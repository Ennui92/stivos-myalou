// The coach's voice. Warm, direct, one coach talking to another.
// Spilios coached middle distance his whole life; the app never talks
// down to him. It talks track.

export const GREETINGS_MORNING = ['Καλημέρα'];
export const GREETINGS_DAY = ['Γεια σου'];
export const GREETINGS_EVENING = ['Καλησπέρα'];

// Greek vocative for addressing by name: Σπήλιος -> Σπήλιο, Ερμής -> Ερμή.
export function vocative(name: string): string {
  const n = name.trim();
  if (n.length > 3 && n.endsWith('ς')) return n.slice(0, -1);
  return n;
}

export const PRAISE_HIGH = [
  'Εξαιρετικά! Σαν τελευταίος γύρος στη Γκρενόμπλ!',
  'Τρομερό πέρασμα! Συνέχισε έτσι.',
  'Πρώτος στο νήμα! Μπράβο σου.',
  'Αυτό ήταν ρεκόρ αγώνων! Εξαιρετική δουλειά.',
];
export const PRAISE_MID = [
  'Καλό τέμπο! Κράτησέ το.',
  'Σταθερή κούρσα. Έτσι χτίζεται η φόρμα.',
  'Καλή δουλειά. Η συνέπεια μετράει πιο πολύ από την ταχύτητα.',
  'Ωραίος ρυθμός. Αύριο λίγο πιο δυνατά.',
];
export const PRAISE_LOW = [
  'Δύσκολη μέρα σήμερα. Και οι πρωταθλητές έχουν τέτοιες. Αύριο πάλι.',
  'Δεν πειράζει. Καμιά προπόνηση δεν πάει χαμένη.',
  'Το ξέρεις καλύτερα από όλους: η κακή προπόνηση είναι κι αυτή προπόνηση.',
  'Σήμερα βαριά πόδια, αύριο φτερά. Συνεχίζουμε.',
];

export const SESSION_END = [
  'Η προπόνηση τελείωσε. Το μυαλό πήρε τα χιλιόμετρά του!',
  'Ωραία δουλειά σήμερα. Το κράνος του μυαλού δυνάμωσε.',
  'Τέλος προπόνησης! Αποθεραπεία και ξεκούραση τώρα.',
];

// Shown on the session summary; small honest science notes.
export const SCIENCE_SNIPPETS = [
  'Η εξάσκηση ταχύτητας σαν τη σημερινή μείωσε τον κίνδυνο άνοιας κατά 29% σε μεγάλη 10ετή έρευνα.',
  'Κάθε προπόνηση ενεργοποιεί τον ιππόκαμπο, το κέντρο της μνήμης του εγκεφάλου.',
  'Οι επιστήμονες το λένε «γνωστικό απόθεμα»: όσο γυμνάζεις το μυαλό, τόσες εφεδρείες χτίζεις.',
  'Η τακτική εξάσκηση 3 φορές τη βδομάδα έδειξε τα καλύτερα αποτελέσματα στις έρευνες.',
  'Το περπάτημα βοηθά κι αυτό το μυαλό. Μια βόλτα σήμερα μετράει διπλά.',
  'Όταν θυμάσαι παλιές ιστορίες δυνατά, γυμνάζεις τη μνήμη και τη διάθεση μαζί.',
];

// Strategy tips for the memory games (the evidence is for teaching
// strategies, not just drilling).
export const MEMORY_TIPS = [
  'Μυστικό του πρωταθλητή: φτιάξε μια μικρή ιστορία που ενώνει τις λέξεις. Όσο πιο τρελή, τόσο καλύτερα!',
  'Φαντάσου κάθε λέξη σαν εικόνα. Δες την καθαρά στο μυαλό σου για δύο δευτερόλεπτα.',
  'Πες τις λέξεις δυνατά, μία μία, σαν να φωνάζεις ονόματα αθλητών στην εκκίνηση.',
  'Βάλε τις λέξεις σε σειρά πάνω σε μια διαδρομή που ξέρεις καλά, σαν στάσεις στο δρομολόγιό σου.',
];

export function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return pick(GREETINGS_MORNING);
  if (h < 18) return pick(GREETINGS_DAY);
  return pick(GREETINGS_EVENING);
}

export function praiseFor(score: number): string {
  if (score >= 80) return pick(PRAISE_HIGH);
  if (score >= 50) return pick(PRAISE_MID);
  return pick(PRAISE_LOW);
}
