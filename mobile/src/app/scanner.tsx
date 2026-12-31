import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/ui/Button';
import { useTheme } from '../context/ThemeContext';
import { ItemCategory } from '../types/api';
import { parseExpiryText } from '../utils/expiryParser';

function guessCategory(productName: string, tags = ''): ItemCategory {
  const hay = `${productName} ${tags}`.toLowerCase();
  if (/tablet|syrup|capsule|medicine|vitamin|paracetamol|dolo|ointment|drop|pill|antibiotic|insulin/.test(hay))
    return 'Medicine';
  if (/cream|crème|sunscreen|serum|lotion|moisturiz|face|wash|soap|shampoo|conditioner|lipstick|cosmetic|toner|aloe|perfume|deodorant|body/.test(hay))
    return 'Skincare';
  if (/protein|whey|creatine|electrolyte|supplement|gym|fitness|dumbbell/.test(hay))
    return 'Fitness';
  if (/bill|electricity|\beb\b|wifi|broadband|gas|water|rent|utility/.test(hay))
    return 'Bills';
  if (/netflix|spotify|prime|hotstar|recharge|subscription|plan|disney|youtube|icloud/.test(hay))
    return 'Subscription';
  if (/insurance|policy|\blic\b|mediclaim|premium/.test(hay))
    return 'Insurance';
  if (/passport|license|licence|visa|aadhaar|aadhar|\bpan\b|voter|certificate|document/.test(hay))
    return 'Documents';
  if (/\bpuc\b|\brc\b|bike|car|scooter|vehicle|petrol|tyre|service/.test(hay))
    return 'Vehicle';
  if (/warranty|guarantee|laptop|phone|mobile|fridge|tv|\bac\b|washing/.test(hay))
    return 'Warranty';
  if (/exam|fee|library|book|course|tuition|college|school/.test(hay))
    return 'Education';
  return 'Food';
}

export default function ScannerScreen() {
  const { colors } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [lookingUp, setLookingUp] = useState(false);
  const [expiryInput, setExpiryInput] = useState('');
  const [expiryItemName, setExpiryItemName] = useState('');
  const [mode, setMode] = useState<'barcode' | 'expiry'>('barcode');

  const liveParsedDate = parseExpiryText(expiryInput);
  const liveGuessedCategory: ItemCategory | null = expiryItemName.trim()
    ? guessCategory(expiryItemName)
    : null;

  const handleBarcode = async ({ data }: { data: string }) => {
    if (scanned || lookingUp) return;
    setScanned(true);
    setLookingUp(true);

    try {
      let productName: string | null = null;
      let productTags = '';
      let defaultCategory: ItemCategory = 'Food';

      // 1. Check Open Food Facts (groceries, snacks, drinks)
      const foodRes = await fetch(
        `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(data)}.json`
      );
      const foodJson = (await foodRes.json()) as {
        status?: number;
        product?: { product_name?: string; categories?: string };
      };

      if (foodJson.status === 1 && foodJson.product?.product_name) {
        productName = foodJson.product.product_name.trim().slice(0, 80);
        productTags = foodJson.product.categories ?? '';
      } else {
        // 2. Fallback: Check Open Beauty Facts (skincare, creams, lotions, cosmetics)
        const beautyRes = await fetch(
          `https://world.openbeautyfacts.org/api/v2/product/${encodeURIComponent(data)}.json`
        );
        const beautyJson = (await beautyRes.json()) as {
          status?: number;
          product?: { product_name?: string; categories?: string };
        };
        if (beautyJson.status === 1 && beautyJson.product?.product_name) {
          productName = beautyJson.product.product_name.trim().slice(0, 80);
          productTags = beautyJson.product.categories ?? '';
          defaultCategory = 'Skincare';
        }
      }

      if (productName) {
        const guessed = guessCategory(productName, productTags);
        const category = defaultCategory === 'Skincare' ? 'Skincare' : guessed;
        router.replace({
          pathname: '/(tabs)/add',
          params: { presetCategory: category, presetName: productName }
        });
        return;
      }

      Alert.alert(
        'Product not found',
        `Scanned code: ${data}. We filled it in the name box so you can edit it!`,
        [
          { text: 'Scan Again', onPress: () => setScanned(false) },
          {
            text: 'Use Code',
            onPress: () =>
              router.replace({
                pathname: '/(tabs)/add',
                params: { presetName: `Item ${data.slice(-6)}` }
              })
          }
        ]
      );
    } catch {
      Alert.alert(
        'Lookup unavailable',
        `Could not check barcode ${data} online right now.`,
        [{ text: 'Scan Again', onPress: () => setScanned(false) }]
      );
    } finally {
      setLookingUp(false);
    }
  };

  const handleParseExpiry = () => {
    const parsed = parseExpiryText(expiryInput);
    if (!parsed) {
      Alert.alert(
        'Could not read date',
        'Try typing printed text like:\n• EXP: 15/08/2027\n• 08/2027\n• AUG 27\n• 2027-08-15'
      );
      return;
    }
    const trimmedName = expiryItemName.trim();
    const detectedCategory = trimmedName ? guessCategory(trimmedName) : undefined;
    router.replace({
      pathname: '/(tabs)/add',
      params: {
        presetExpiry: parsed,
        ...(trimmedName ? { presetName: trimmedName } : {}),
        ...(detectedCategory ? { presetCategory: detectedCategory } : {})
      }
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient
        colors={colors.heroGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <SafeAreaView edges={['top']}>
          <View style={styles.topRow}>
            <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
              <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Smart Scanner</Text>
              <Text style={styles.sub}>Scan barcodes or extract EXP dates</Text>
            </View>
          </View>

          <View style={styles.modeRow}>
            <Pressable
              onPress={() => setMode('barcode')}
              style={[styles.modePill, mode === 'barcode' ? styles.modePillActive : null]}
            >
              <Ionicons
                name="barcode-outline"
                size={16}
                color={mode === 'barcode' ? colors.primaryDark : '#FFFFFF'}
              />
              <Text
                style={[
                  styles.modeText,
                  { color: mode === 'barcode' ? colors.primaryDark : '#FFFFFF' }
                ]}
              >
                Barcode Scan
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setMode('expiry')}
              style={[styles.modePill, mode === 'expiry' ? styles.modePillActive : null]}
            >
              <Ionicons
                name="calendar-outline"
                size={16}
                color={mode === 'expiry' ? colors.primaryDark : '#FFFFFF'}
              />
              <Text
                style={[
                  styles.modeText,
                  { color: mode === 'expiry' ? colors.primaryDark : '#FFFFFF' }
                ]}
              >
                EXP Text Reader
              </Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </LinearGradient>

      {mode === 'barcode' ? (
        !permission ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : !permission.granted ? (
          <View style={styles.center}>
            <Ionicons name="camera-outline" size={52} color={colors.primary} />
            <Text style={[styles.permTitle, { color: colors.text }]}>Camera Permission Needed</Text>
            <Text style={[styles.permSub, { color: colors.textMuted }]}>
              Allow camera access to scan product barcodes on groceries, medicines &amp; skincare.
            </Text>
            <Button title="Allow Camera" onPress={() => void requestPermission()} />
          </View>
        ) : (
          <View style={{ flex: 1 }}>
            <CameraView
              style={{ flex: 1 }}
              facing="back"
              barcodeScannerSettings={{
                barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'qr']
              }}
              onBarcodeScanned={scanned ? undefined : (e) => void handleBarcode(e)}
            />
            <View style={styles.overlay}>
              <View style={[styles.scanFrame, { borderColor: colors.primaryLight }]} />
              <Text style={styles.scanHint}>
                {lookingUp
                  ? 'Looking up product details...'
                  : 'Align barcode inside the box'}
              </Text>
              {scanned && !lookingUp ? (
                <Button title="Scan Again" onPress={() => setScanned(false)} style={{ marginTop: 14 }} />
              ) : null}
            </View>
          </View>
        )
      ) : (
        <View style={styles.parserArea}>
          <View
            style={[
              styles.parserCard,
              { backgroundColor: colors.surface, borderColor: colors.border }
            ]}
          >
            <Text style={[styles.permTitle, { color: colors.text, textAlign: 'left' }]}>
              Smart EXP Date Reader
            </Text>
            <Text style={[styles.permSub, { color: colors.textMuted, textAlign: 'left' }]}>
              Type or paste the text printed on your packet (for example: &quot;EXP 08/2027&quot;,
              &quot;USE BY 15.03.2026&quot;, or &quot;AUG 27&quot;) and we&apos;ll extract the exact
              expiry date automatically.
            </Text>
            <TextInput
              value={expiryInput}
              onChangeText={setExpiryInput}
              placeholder="e.g., EXP: 15/08/2027"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: liveParsedDate ? colors.safe : colors.border,
                  color: colors.text
                }
              ]}
            />
            {liveParsedDate ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  padding: 12,
                  borderRadius: 12,
                  backgroundColor: colors.safeSoft,
                  marginBottom: 14
                }}
              >
                <Ionicons name="checkmark-circle" size={20} color={colors.safe} />
                <Text style={{ color: colors.safe, fontWeight: '800', fontSize: 13.5 }}>
                  Detected Expiry Date: {liveParsedDate}
                </Text>
              </View>
            ) : expiryInput.trim().length > 2 ? (
              <Text style={{ color: colors.warning, fontSize: 12, fontWeight: '600', marginBottom: 12 }}>
                Keep typing... try format like EXP: 15/08/2027 or AUG 27
              </Text>
            ) : null}
            <TextInput
              value={expiryItemName}
              onChangeText={setExpiryItemName}
              placeholder="Optional item name (e.g., Aloe Body Lotion, Dolo 650)"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.text
                }
              ]}
            />
            {liveGuessedCategory ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: -6,
                  marginBottom: 14,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 10,
                  alignSelf: 'flex-start',
                  backgroundColor: colors.primarySoft
                }}
              >
                <Ionicons name="sparkles" size={14} color={colors.primary} />
                <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 12 }}>
                  Auto Category: {liveGuessedCategory}
                </Text>
              </View>
            ) : null}
            <Button title="Extract Date & Fill Item" onPress={handleParseExpiry} />
            <Text style={[styles.ocrNote, { color: colors.textMuted }]}>
              Tip: Live camera OCR text scanning (ML Kit) will be enabled inside the final Play
              Store native build (`.aab`). Barcode camera scanning works live right now!
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
    marginBottom: 12
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  title: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  sub: { color: 'rgba(255,255,255,0.82)', fontSize: 12.5 },
  modeRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 12,
    padding: 3,
    gap: 4
  },
  modePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 9
  },
  modePillActive: {
    backgroundColor: '#FFFFFF'
  },
  modeText: {
    fontSize: 12.5,
    fontWeight: '800'
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28
  },
  permTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 12,
    marginBottom: 6,
    textAlign: 'center'
  },
  permSub: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 20
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.32)'
  },
  scanFrame: {
    width: 248,
    height: 162,
    borderRadius: 20,
    borderWidth: 3,
    backgroundColor: 'transparent'
  },
  scanHint: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 16,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999
  },
  parserArea: {
    padding: 16
  },
  parserCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 20
  },
  input: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 14
  },
  ocrNote: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 14
  }
});
