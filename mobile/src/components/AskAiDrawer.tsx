import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { getFontFamily, THEME, UI_COPY } from '../constants/theme';
import { Article, LanguageCode } from '../types/news';
import { CloseIcon, SparklesIcon } from './Icons';

interface AskAiDrawerProps {
  visible: boolean;
  article: Article | null;
  lang: LanguageCode;
  onClose: () => void;
}

export const AskAiDrawer: React.FC<AskAiDrawerProps> = ({
  visible,
  article,
  lang,
  onClose,
}) => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);

  const isRTL = lang === 'ar';
  const copy = UI_COPY[lang];
  const fontRegular = getFontFamily(lang, 'regular');
  const fontSemi = getFontFamily(lang, 'semibold');
  const fontBold = getFontFamily(lang, 'bold');

  const localized = article?.translations[lang] ?? article?.translations.en;

  const quickPrompts = useMemo(() => {
    if (lang === 'ar') {
      return [
        { label: 'لخّص الأثر التقني', answer: localized?.more.technical ?? '' },
        { label: 'ما الفائدة للأعمال؟', answer: localized?.more.business ?? '' },
        { label: 'كيف يؤثر على الشرق الأوسط؟', answer: localized?.more.mena_impact ?? '' },
      ];
    }
    if (lang === 'fr') {
      return [
        { label: 'Impact technique', answer: localized?.more.technical ?? '' },
        { label: 'Valeur business', answer: localized?.more.business ?? '' },
        { label: 'Impact MENA', answer: localized?.more.mena_impact ?? '' },
      ];
    }
    if (lang === 'hi') {
      return [
        { label: 'तकनीकी सार', answer: localized?.more.technical ?? '' },
        { label: 'व्यापार प्रभाव', answer: localized?.more.business ?? '' },
        { label: 'MENA प्रभाव', answer: localized?.more.mena_impact ?? '' },
      ];
    }
    return [
      { label: 'Technical deep-dive', answer: localized?.more.technical ?? '' },
      { label: 'Business takeaway', answer: localized?.more.business ?? '' },
      { label: 'Why it matters in MENA', answer: localized?.more.mena_impact ?? '' },
    ];
  }, [lang, localized]);

  const handleAsk = () => {
    if (!question.trim() || !localized) return;
    const q = question.toLowerCase();
    if (q.includes('mena') || q.includes('middle east') || q.includes('الشرق')) {
      setAnswer(localized.more.mena_impact);
    } else if (q.includes('tech') || q.includes('how') || q.includes('تقن')) {
      setAnswer(`${localized.more.technical}\n\n${localized.brief_p1}`);
    } else {
      setAnswer(`${localized.more.business}\n\n${localized.brief_p2}`);
    }
    setQuestion('');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={[styles.header, isRTL && styles.rowRTL]}>
            <View style={[styles.titleRow, isRTL && styles.rowRTL]}>
              <View style={styles.iconBadge}>
                <SparklesIcon size={16} color={THEME.primaryAccent} />
              </View>
              <Text style={[styles.title, { fontFamily: fontBold }]}>
                {copy.askAiTitle}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                setAnswer(null);
                onClose();
              }}
              style={styles.closeBtn}
            >
              <CloseIcon size={18} color={THEME.primaryInk} />
            </TouchableOpacity>
          </View>

          {localized && (
            <Text
              numberOfLines={2}
              style={[
                styles.headlineRef,
                isRTL && styles.textRTL,
                { fontFamily: fontSemi },
              ]}
            >
              {localized.headline}
            </Text>
          )}

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            <View style={[styles.promptsWrap, isRTL && styles.rowRTL]}>
              {quickPrompts.map((p) => (
                <TouchableOpacity
                  key={p.label}
                  onPress={() => setAnswer(p.answer)}
                  style={styles.promptChip}
                >
                  <Text style={[styles.promptChipText, { fontFamily: fontSemi }]}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {answer && (
              <View style={styles.answerBox}>
                <Text
                  style={[
                    styles.answerText,
                    isRTL && styles.textRTL,
                    { fontFamily: fontRegular },
                  ]}
                >
                  {answer}
                </Text>
              </View>
            )}
          </ScrollView>

          <View style={[styles.inputRow, isRTL && styles.rowRTL]}>
            <TextInput
              value={question}
              onChangeText={setQuestion}
              placeholder={copy.askAiPlaceholder}
              placeholderTextColor={THEME.mutedInk}
              onSubmitEditing={handleAsk}
              style={[
                styles.input,
                isRTL && styles.textRTL,
                { fontFamily: fontRegular },
              ]}
            />
            <TouchableOpacity onPress={handleAsk} style={styles.sendBtn}>
              <SparklesIcon size={15} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(28, 26, 23, 0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: THEME.cardSurface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 30,
    maxHeight: '72%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: THEME.pastelHighlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.primaryInk,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: THEME.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headlineRef: {
    fontSize: 13.5,
    color: THEME.mutedInk,
    marginBottom: 14,
  },
  body: {
    maxHeight: 220,
    marginBottom: 14,
  },
  promptsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  promptChip: {
    backgroundColor: THEME.pastelHighlight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  promptChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: THEME.primaryInk,
  },
  answerBox: {
    backgroundColor: THEME.background,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: THEME.hairline,
  },
  answerText: {
    fontSize: 14,
    lineHeight: 21,
    color: THEME.primaryInk,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: THEME.background,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 11,
    fontSize: 14,
    color: THEME.primaryInk,
    borderWidth: 1,
    borderColor: THEME.hairline,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: THEME.primaryAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textRTL: {
    textAlign: 'right',
  },
});
