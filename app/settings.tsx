import { router } from 'expo-router';
import React from 'react';
import { Switch, TextInput, View } from 'react-native';
import { Body, BigButton, Card, Heading, Row, Screen, Spacer, useT } from '../src/components/ui';
import { cancelReminders, setupDailyReminder } from '../src/notifications';
import { useStore } from '../src/store/useStore';
import { colors, radius, space } from '../src/theme';

export default function Settings() {
  const t = useT();
  const name = useStore((s) => s.name);
  const setName = useStore((s) => s.setName);
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const deviceId = useStore((s) => s.deviceId);

  const applyReminder = (on: boolean, hour: number) => {
    if (on) void setupDailyReminder(hour, settings.reminderMinute, name);
    else void cancelReminders();
  };

  const bumpHour = (d: number) => {
    const hour = (settings.reminderHour + d + 24) % 24;
    updateSettings({ reminderHour: hour });
    applyReminder(settings.remindersOn, hour);
  };

  return (
    <Screen>
      <Heading size="h1">Ρυθμίσεις ⚙️</Heading>
      <Spacer h={space.m} />

      <Card>
        <Body size="h3" bold>
          Το όνομά μου
        </Body>
        <Spacer h={space.s} />
        <TextInput
          value={name}
          onChangeText={setName}
          accessibilityLabel="Το όνομά σου"
          style={{
            backgroundColor: colors.cream,
            borderWidth: 2,
            borderColor: colors.border,
            borderRadius: radius.button,
            padding: space.m,
            fontSize: t.h3,
            color: colors.ink,
          }}
        />
      </Card>

      <Spacer h={space.m} />
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <Body size="h3" bold>
            Καθημερινή υπενθύμιση
          </Body>
          <Switch
            value={settings.remindersOn}
            accessibilityLabel="Καθημερινή υπενθύμιση"
            onValueChange={(v) => {
              updateSettings({ remindersOn: v });
              applyReminder(v, settings.reminderHour);
            }}
            trackColor={{ true: colors.blue, false: colors.border }}
          />
        </Row>
        {settings.remindersOn && (
          <>
            <Spacer h={space.m} />
            <Row style={{ justifyContent: 'center', gap: space.m }}>
              <BigButton label="−" small color={colors.card} textColor={colors.ink} style={{ width: 80, borderWidth: 1, borderColor: colors.border }} onPress={() => bumpHour(-1)} />
              <Heading size="h1">
                {String(settings.reminderHour).padStart(2, '0')}:00
              </Heading>
              <BigButton label="+" small color={colors.card} textColor={colors.ink} style={{ width: 80, borderWidth: 1, borderColor: colors.border }} onPress={() => bumpHour(1)} />
            </Row>
          </>
        )}
      </Card>

      <Spacer h={space.m} />
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <Body size="h3" bold>
            Ήχοι
          </Body>
          <Switch
            value={settings.soundOn}
            accessibilityLabel="Ήχοι"
            onValueChange={(v) => updateSettings({ soundOn: v })}
            trackColor={{ true: colors.blue, false: colors.border }}
          />
        </Row>
      </Card>

      <Spacer h={space.m} />
      <Card>
        <Body size="h3" bold>
          Μέγεθος γραμμάτων
        </Body>
        <Spacer h={space.s} />
        <View style={{ gap: space.s }}>
          {[
            { v: 1, label: 'Κανονικά' },
            { v: 1.15, label: 'Μεγάλα' },
            { v: 1.3, label: 'Πολύ μεγάλα' },
          ].map((o) => (
            <BigButton
              key={o.v}
              label={o.label}
              small
              color={settings.textScale === o.v ? colors.blue : colors.card}
              textColor={settings.textScale === o.v ? colors.white : colors.ink}
              style={{ borderWidth: 1, borderColor: colors.border }}
              onPress={() => updateSettings({ textScale: o.v })}
            />
          ))}
        </View>
      </Card>

      <Spacer h={space.m} />
      <Card tint={colors.blueSoft}>
        <Body size="body" bold color={colors.blue}>
          Για τον Ερμή 👨‍💻
        </Body>
        <Spacer h={4} />
        <Body size="small" color={colors.inkSoft}>
          Κωδικός συγχρονισμού: {deviceId ? deviceId.slice(0, 8) : '...'}
        </Body>
        <Body size="small" color={colors.inkSoft}>
          Η πρόοδος αποθηκεύεται στη συσκευή και αντιγράφεται με ασφάλεια στο cloud.
        </Body>
      </Card>

      <Spacer h={space.m} />
      <BigButton label="Η Επιστήμη 🔬" small color={colors.card} textColor={colors.ink} style={{ borderWidth: 1, borderColor: colors.border }} onPress={() => router.push('/science')} />
      <Spacer h={space.s} />
      <BigButton label="ΑΡΧΙΚΗ ΣΕΛΙΔΑ" onPress={() => router.replace('/home')} />
      <Spacer h={space.m} />
      <Body size="small" center color={colors.inkSoft}>
        Στίβος του Μυαλού 1.0 · Φτιαγμένο με αγάπη από τον Ερμή για τον Σπήλιο ❤️
      </Body>
    </Screen>
  );
}
