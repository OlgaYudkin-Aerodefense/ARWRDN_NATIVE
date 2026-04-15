import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';

const TABS = ['Events', 'Notifications'];

export default function Header() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('Events');

  return (
    <View style={[styles.container, { paddingTop: insets.top || 16 }]}>
      <View style={styles.topRow}>
        <Image
          source={require('../../../assets/ADLogo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.orgName}>Organization Name</Text>
      </View>

      <View style={styles.tabRow}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, isActive && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.7}
            >
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
    paddingHorizontal: 16,
    paddingBottom: 0,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingBottom: 12,
  },
  logo: {
    width: 36,
    height: 36,
  },
  orgName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000000',
  },
  tabRow: {
    flexDirection: 'row',
    gap: 4,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#000000',
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#9ca3af',
  },
  tabLabelActive: {
    color: '#000000',
  },
});
