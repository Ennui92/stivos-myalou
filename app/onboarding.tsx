import { router } from 'expo-router';
import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Laurel } from '../src/components/Laurel';
import { Body, BigButton, Card, Heading, Screen, Spacer, useT } from '../src/components/ui';
import { setupDailyReminder } from '../src/notifications';
import { useStore } from '../src/store/useStore';
import { colors, radius, space } from '../src/theme';

const PAGES = 5;

export default function Onboarding() {
  const t = useT();
  const [page, setPage] = useState(0);
  const [name, setName] = useState('Σπήλιος');
  const setStoreName = useStore((s) => s.setName);
  const completeOnboarding = useStore((s) => s.completeOnboarding);
  const settings = useStore((s) => s.settings);

  const finish = () => {
    setStoreName(name.trim() || 'Προπονητή');
    completeOnboarding();
    void setupDailyReminder(settings.reminderHour, settings.reminderMinute, name.trim());
    router.replace('/home');
  };

  return (
    <Screen>
      <View style={{ minHeight: 560 }}>
        {page === 0 && (
          <View style={{ alignItems: 'center' }}>
            <Spacer h={space.xl} />
            <Laurel size={150} />
            <Heading size="display" center>
              Στίβος του Μυαλού
            </Heading>
            <Spacer h={space.m} />
            <Body size="h3" center color={colors.inkSoft}>
              Η προπόνηση δεν σταματά ποτέ.
            </Body>
            <Spacer h={space.l} />
            <Card>
              <Body size="h3" center>
                Μια εφαρμογή γυμναστικής για το μυαλό, φτιαγμένη για αθλητές του στίβου. Για σένα.
              </Body>
            </Card>
          </View>
        )}

        {page === 1 && (
          <View>
            <Spacer h={space.l} />
            <Heading size="h1" center>
              Το μυαλό είναι σαν μυς 💪
            </Heading>
            <Spacer h={space.l} />
            <Card>
              <Body size="h3">
                Όπως τα πόδια θέλουν χιλιόμετρα για να μείνουν δυνατά, έτσι και ο εγκέφαλος θέλει
                προπόνηση.
              </Body>
              <Spacer />
              <Body size="h3">
                Οι έρευνες δείχνουν ότι η συστηματική νοητική άσκηση δυναμώνει τη φαιά ουσία,
                χτίζει εφεδρείες και βοηθά στην πρόληψη της άνοιας και της φθοράς του χρόνου.
              </Body>
            </Card>
          </View>
        )}

        {page === 2 && (
          <View>
            <Spacer h={space.l} />
            <Heading size="h1" center>
              Η καθημερινή προπόνηση 🏃
            </Heading>
            <Spacer h={space.l} />
            <Card>
              <Body size="h3">1. Μαθαίνεις 5 λέξεις (το ζέσταμα)</Body>
              <Spacer h={space.s} />
              <Body size="h3">2. Παίζεις 3 σύντομα παιχνίδια (το κυρίως πρόγραμμα)</Body>
              <Spacer h={space.s} />
              <Body size="h3">3. Θυμάσαι τις λέξεις και μια παλιά ιστορία (η αποθεραπεία)</Body>
              <Spacer h={space.s} />
              <Body size="h3" color={colors.inkSoft}>
                Όλο μαζί: 10 με 15 λεπτά. Σαν ένα καλό πρωινό τρέξιμο.
              </Body>
            </Card>
          </View>
        )}

        {page === 3 && (
          <View>
            <Spacer h={space.l} />
            <Heading size="h1" center>
              Ο Αγώνας της εβδομάδας 🏆
            </Heading>
            <Spacer h={space.l} />
            <Card>
              <Body size="h3">
                Μία φορά τη βδομάδα τρέχεις τον Αγώνα: σταθερές δοκιμασίες που μετρούν τη φόρμα
                του μυαλού σου.
              </Body>
              <Spacer />
              <Body size="h3">
                Ο Δείκτης Φόρμας σου ανεβαίνει με τη συνέπεια, κερδίζεις μετάλλια και βλέπεις την
                πρόοδό σου, όπως στο σημειωματάριο του προπονητή.
              </Body>
            </Card>
          </View>
        )}

        {page === 4 && (
          <View>
            <Spacer h={space.l} />
            <Heading size="h1" center>
              Πώς να σε φωνάζω;
            </Heading>
            <Spacer h={space.l} />
            <TextInput
              value={name}
              onChangeText={setName}
              accessibilityLabel="Το όνομά σου"
              style={{
                backgroundColor: colors.white,
                borderWidth: 2,
                borderColor: colors.border,
                borderRadius: radius.button,
                padding: space.m,
                fontSize: t.h2,
                textAlign: 'center',
                color: colors.ink,
              }}
            />
            <Spacer h={space.l} />
            <Card tint={colors.amberSoft}>
              <Body size="h3" center>
                Φτιαγμένο με αγάπη από τον Ερμή, για τον καλύτερο προπονητή που ξέρει. ❤️
              </Body>
            </Card>
          </View>
        )}
      </View>

      <Spacer h={space.l} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
        {Array.from({ length: PAGES }, (_, i) => (
          <View
            key={i}
            style={{
              width: 12,
              height: 12,
              borderRadius: 6,
              backgroundColor: i === page ? colors.blue : colors.border,
            }}
          />
        ))}
      </View>
      <Spacer h={space.m} />
      <BigButton
        label={page < PAGES - 1 ? 'ΣΥΝΕΧΕΙΑ' : 'ΞΕΚΙΝΑΜΕ!'}
        onPress={() => (page < PAGES - 1 ? setPage(page + 1) : finish())}
      />
      {page > 0 && (
        <>
          <Spacer h={space.s} />
          <BigButton
            label="Πίσω"
            small
            color={colors.card}
            textColor={colors.inkSoft}
            onPress={() => setPage(page - 1)}
          />
        </>
      )}
    </Screen>
  );
}
