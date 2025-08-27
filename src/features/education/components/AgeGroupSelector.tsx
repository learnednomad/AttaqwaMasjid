import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  Modal,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../../../lib/auth';
import { useTheme } from '../../../lib/use-theme-config';

// American Muslim Age Groups with Icons and Colors
const AGE_GROUPS = [
  {
    id: 'PRESCHOOL',
    title: 'Little Muslims',
    subtitle: 'Ages 3-4',
    grades: 'Pre-K',
    icon: '🧸',
    color: ['#FFE5B4', '#FFD700'],
    description: 'Fun stories, basic Islamic concepts, and playful learning',
    features: ['Picture Books', 'Audio Stories', 'Simple Games', 'Coloring'],
  },
  {
    id: 'ELEMENTARY',
    title: 'Young Believers',
    subtitle: 'Ages 5-8',
    grades: 'K-3rd Grade',
    icon: '🌟',
    color: ['#87CEEB', '#4169E1'],
    description: 'Beginning Quran, prayer basics, and Prophet stories',
    features: ['Learn to Pray', 'Arabic Letters', 'Prophet Stories', 'Quizzes'],
  },
  {
    id: 'MIDDLE_SCHOOL',
    title: 'Rising Stars',
    subtitle: 'Ages 9-12',
    grades: '4th-7th Grade',
    icon: '🌙',
    color: ['#98FB98', '#228B22'],
    description: 'Quran memorization, Islamic history, and values',
    features: ['Quran Memorization', 'Islamic History', 'Hadith Studies', 'Projects'],
  },
  {
    id: 'HIGH_SCHOOL',
    title: 'Future Leaders',
    subtitle: 'Ages 13-17',
    grades: '8th-12th Grade',
    icon: '🎓',
    color: ['#DDA0DD', '#8B008B'],
    description: 'Advanced studies, teen issues, and leadership',
    features: ['Tafsir', 'Fiqh', 'Teen Topics', 'Community Service'],
  },
  {
    id: 'COLLEGE',
    title: 'Young Adults',
    subtitle: 'Ages 18-22',
    grades: 'University',
    icon: '🎯',
    color: ['#FFB6C1', '#DC143C'],
    description: 'Deep understanding, career guidance, and marriage',
    features: ['Advanced Fiqh', 'Career & Islam', 'Marriage Prep', 'MSA Resources'],
  },
  {
    id: 'ADULTS',
    title: 'Lifelong Learners',
    subtitle: 'Ages 23+',
    grades: 'Adult Education',
    icon: '📚',
    color: ['#B0C4DE', '#4682B4'],
    description: 'Comprehensive Islamic knowledge and family guidance',
    features: ['Parenting', 'Tafsir Classes', 'Convert Support', 'Family Fiqh'],
  },
];

interface AgeGroupSelectorProps {
  onSelect: (ageGroup: string) => void;
  currentAgeGroup?: string;
  isParentMode?: boolean;
}

export const AgeGroupSelector: React.FC<AgeGroupSelectorProps> = ({
  onSelect,
  currentAgeGroup,
  isParentMode = false,
}) => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [selectedGroup, setSelectedGroup] = useState(currentAgeGroup);
  const [showDetails, setShowDetails] = useState(false);
  const [detailGroup, setDetailGroup] = useState<typeof AGE_GROUPS[0] | null>(null);

  const isDark = theme === 'dark';

  const handleGroupSelect = (group: typeof AGE_GROUPS[0]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    if (isParentMode) {
      // Parent selecting for child
      setDetailGroup(group);
      setShowDetails(true);
    } else {
      // Direct selection
      setSelectedGroup(group.id);
      onSelect(group.id);
    }
  };

  const confirmSelection = () => {
    if (detailGroup) {
      setSelectedGroup(detailGroup.id);
      onSelect(detailGroup.id);
      setShowDetails(false);
    }
  };

  const renderAgeCard = (group: typeof AGE_GROUPS[0]) => {
    const isSelected = selectedGroup === group.id;
    
    return (
      <TouchableOpacity
        key={group.id}
        onPress={() => handleGroupSelect(group)}
        style={[styles.card, isSelected && styles.selectedCard]}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={group.color}
          style={styles.cardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.cardContent}>
            <Text style={styles.cardIcon}>{group.icon}</Text>
            <Text style={[styles.cardTitle, isDark && styles.darkText]}>
              {group.title}
            </Text>
            <Text style={[styles.cardSubtitle, isDark && styles.darkSubtext]}>
              {group.subtitle}
            </Text>
            <Text style={[styles.cardGrades, isDark && styles.darkSubtext]}>
              {group.grades}
            </Text>
            {isSelected && (
              <View style={styles.selectedBadge}>
                <Text style={styles.selectedText}>✓ Selected</Text>
              </View>
            )}
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const renderDetailModal = () => {
    if (!detailGroup) return null;
    
    return (
      <Modal
        visible={showDetails}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDetails(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDark && styles.darkModal]}>
            <LinearGradient
              colors={detailGroup.color}
              style={styles.modalHeader}
            >
              <Text style={styles.modalIcon}>{detailGroup.icon}</Text>
              <Text style={styles.modalTitle}>{detailGroup.title}</Text>
              <Text style={styles.modalSubtitle}>{detailGroup.subtitle}</Text>
            </LinearGradient>
            
            <View style={styles.modalBody}>
              <Text style={[styles.sectionTitle, isDark && styles.darkText]}>
                About This Age Group
              </Text>
              <Text style={[styles.description, isDark && styles.darkSubtext]}>
                {detailGroup.description}
              </Text>
              
              <Text style={[styles.sectionTitle, isDark && styles.darkText]}>
                Learning Features
              </Text>
              {detailGroup.features.map((feature, index) => (
                <View key={index} style={styles.featureRow}>
                  <Text style={styles.featureBullet}>•</Text>
                  <Text style={[styles.featureText, isDark && styles.darkSubtext]}>
                    {feature}
                  </Text>
                </View>
              ))}
              
              {isParentMode && (
                <View style={styles.parentNote}>
                  <Text style={[styles.noteTitle, isDark && styles.darkText]}>
                    👨‍👩‍👧 Parent Note
                  </Text>
                  <Text style={[styles.noteText, isDark && styles.darkSubtext]}>
                    Content in this age group is carefully curated for American Muslim
                    children. You'll have full visibility of your child's progress
                    and can restrict specific content if needed.
                  </Text>
                </View>
              )}
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.cancelButton, isDark && styles.darkButton]}
                  onPress={() => setShowDetails(false)}
                >
                  <Text style={[styles.cancelText, isDark && styles.darkButtonText]}>
                    Cancel
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.confirmButton}
                  onPress={confirmSelection}
                >
                  <LinearGradient
                    colors={detailGroup.color}
                    style={styles.confirmGradient}
                  >
                    <Text style={styles.confirmText}>Select This Group</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, isDark && styles.darkText]}>
          {isParentMode ? "Select Your Child's Age Group" : 'Choose Your Learning Path'}
        </Text>
        <Text style={[styles.subtitle, isDark && styles.darkSubtext]}>
          Content is tailored for American Muslim students
        </Text>
      </View>
      
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {AGE_GROUPS.map(renderAgeCard)}
      </ScrollView>
      
      {isParentMode && (
        <View style={styles.parentTip}>
          <Text style={[styles.tipText, isDark && styles.darkSubtext]}>
            💡 Tip: You can change this anytime from parent settings
          </Text>
        </View>
      )}
      
      {renderDetailModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 20,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  scrollContent: {
    paddingHorizontal: 15,
  },
  card: {
    width: 150,
    height: 200,
    marginHorizontal: 8,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  selectedCard: {
    transform: [{ scale: 1.05 }],
  },
  cardGradient: {
    flex: 1,
    padding: 15,
  },
  cardContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 5,
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 3,
  },
  cardGrades: {
    fontSize: 11,
    color: '#fff',
    opacity: 0.8,
  },
  selectedBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  selectedText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#228B22',
  },
  parentTip: {
    marginTop: 15,
    paddingHorizontal: 20,
  },
  tipText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
  },
  modalHeader: {
    padding: 20,
    alignItems: 'center',
  },
  modalIcon: {
    fontSize: 50,
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 5,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
  },
  modalBody: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginTop: 15,
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 10,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  featureBullet: {
    fontSize: 14,
    color: '#228B22',
    marginRight: 8,
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
  },
  parentNote: {
    backgroundColor: '#f0f8ff',
    padding: 15,
    borderRadius: 10,
    marginTop: 15,
  },
  noteTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 5,
  },
  noteText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    color: '#666',
  },
  confirmButton: {
    flex: 1,
    marginLeft: 10,
    borderRadius: 10,
    overflow: 'hidden',
  },
  confirmGradient: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  confirmText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  // Dark mode styles
  darkText: {
    color: '#fff',
  },
  darkSubtext: {
    color: '#aaa',
  },
  darkModal: {
    backgroundColor: '#1a1a1a',
  },
  darkButton: {
    borderColor: '#444',
  },
  darkButtonText: {
    color: '#fff',
  },
});