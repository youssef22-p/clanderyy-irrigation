import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

interface DayPrediction {
  day: string;
  date: string;
  irrigation_mm: number;
  electricity_cost_tnd: number;
  water_cost_tnd: number;
  total_cost_tnd: number;
  co2_emission_kg: number;
  irrigation_status: string;
}

interface WeeklySummary {
  total_irrigation_mm: number;
  total_electricity_cost_tnd: number;
  total_water_cost_tnd: number;
  total_cost_tnd: number;
  total_co2_emission_kg: number;
}

interface CostAnalysisTableProps {
  predictions: DayPrediction[];
  weeklySummary: WeeklySummary;
}

const CostAnalysisTable: React.FC<CostAnalysisTableProps> = ({
  predictions,
  weeklySummary
}) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'critical': return '#FF3B30';
      case 'urgent': return '#FF9500';
      case 'needed': return '#FFCC02';
      case 'optimal': return '#34C759';
      default: return '#8E8E93';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'critical': return 'warning';
      case 'urgent': return 'alert-circle';
      case 'needed': return 'water';
      case 'optimal': return 'checkmark-circle';
      default: return 'remove-circle';
    }
  };

  const formatCurrency = (amount: number) => {
    return `${amount.toFixed(3)} TND`;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#009245', '#00B855']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={styles.headerTitle}>7-Day Cost Analysis</Text>
        <Text style={styles.headerSubtitle}>Irrigation Forecast & Expenses</Text>
      </LinearGradient>

      {/* Table */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.table}>
          {/* Table Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.headerCell, styles.dayColumn]}>Day</Text>
            <Text style={[styles.headerCell, styles.irrigationColumn]}>Irrigation</Text>
            <Text style={[styles.headerCell, styles.costColumn]}>Water Cost</Text>
            <Text style={[styles.headerCell, styles.costColumn]}>Electricity</Text>
            <Text style={[styles.headerCell, styles.totalColumn]}>Total Cost</Text>
            <Text style={[styles.headerCell, styles.statusColumn]}>Status</Text>
          </View>

          {/* Table Rows */}
          {predictions.map((prediction, index) => (
            <View 
              key={prediction.day} 
              style={[
                styles.tableRow,
                index % 2 === 0 ? styles.evenRow : styles.oddRow
              ]}
            >
              <View style={[styles.cell, styles.dayColumn]}>
                <Text style={styles.dayText}>{prediction.day.replace('day', 'Day ')}</Text>
                <Text style={styles.dateText}>{formatDate(prediction.date)}</Text>
              </View>
              
              <View style={[styles.cell, styles.irrigationColumn]}>
                <Text style={styles.irrigationText}>
                  {prediction.irrigation_mm.toFixed(1)} mm
                </Text>
                <Text style={styles.subText}>
                  {(prediction.irrigation_mm * 0.001).toFixed(3)} m³
                </Text>
              </View>
              
              <View style={[styles.cell, styles.costColumn]}>
                <Text style={styles.costText}>
                  {formatCurrency(prediction.water_cost_tnd)}
                </Text>
              </View>
              
              <View style={[styles.cell, styles.costColumn]}>
                <Text style={styles.costText}>
                  {formatCurrency(prediction.electricity_cost_tnd)}
                </Text>
              </View>
              
              <View style={[styles.cell, styles.totalColumn]}>
                <Text style={[styles.totalText, { 
                  color: prediction.total_cost_tnd > 5 ? '#FF3B30' : '#009245' 
                }]}>
                  {formatCurrency(prediction.total_cost_tnd)}
                </Text>
              </View>
              
              <View style={[styles.cell, styles.statusColumn]}>
                <View style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(prediction.irrigation_status) }
                ]}>
                  <Ionicons 
                    name={getStatusIcon(prediction.irrigation_status)} 
                    size={12} 
                    color="white" 
                  />
                </View>
              </View>
            </View>
          ))}

          {/* Summary Row */}
          <LinearGradient
            colors={['#F8F9FA', '#E9ECEF']}
            style={styles.summaryRow}
          >
            <View style={[styles.cell, styles.dayColumn]}>
              <Text style={styles.summaryLabel}>TOTAL</Text>
              <Text style={styles.summarySubtext}>7 Days</Text>
            </View>
            
            <View style={[styles.cell, styles.irrigationColumn]}>
              <Text style={styles.summaryValue}>
                {weeklySummary.total_irrigation_mm.toFixed(1)} mm
              </Text>
              <Text style={styles.summarySubtext}>
                {(weeklySummary.total_irrigation_mm * 0.001).toFixed(3)} m³
              </Text>
            </View>
            
            <View style={[styles.cell, styles.costColumn]}>
              <Text style={styles.summaryValue}>
                {formatCurrency(weeklySummary.total_water_cost_tnd)}
              </Text>
            </View>
            
            <View style={[styles.cell, styles.costColumn]}>
              <Text style={styles.summaryValue}>
                {formatCurrency(weeklySummary.total_electricity_cost_tnd)}
              </Text>
            </View>
            
            <View style={[styles.cell, styles.totalColumn]}>
              <Text style={[styles.summaryTotal, {
                color: weeklySummary.total_cost_tnd > 30 ? '#FF3B30' : '#009245'
              }]}>
                {formatCurrency(weeklySummary.total_cost_tnd)}
              </Text>
            </View>
            
            <View style={[styles.cell, styles.statusColumn]}>
              <Text style={styles.co2Text}>
                {weeklySummary.total_co2_emission_kg.toFixed(2)} kg CO₂
              </Text>
            </View>
          </LinearGradient>
        </View>
      </ScrollView>

      {/* Footer Info */}
      <View style={styles.footer}>
        <View style={styles.footerItem}>
          <Ionicons name="information-circle" size={16} color="#009245" />
          <Text style={styles.footerText}>
            Costs based on Tunisian rates: 0.21 TND/kWh, 0.20 TND/m³
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },
  table: {
    minWidth: 600,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    borderBottomWidth: 2,
    borderBottomColor: '#E9ECEF',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F4',
  },
  evenRow: {
    backgroundColor: '#FAFBFC',
  },
  oddRow: {
    backgroundColor: 'white',
  },
  summaryRow: {
    flexDirection: 'row',
    borderTopWidth: 2,
    borderTopColor: '#009245',
  },
  cell: {
    padding: 12,
    justifyContent: 'center',
  },
  headerCell: {
    padding: 12,
    fontSize: 12,
    fontWeight: 'bold',
    color: '#495057',
    textAlign: 'center',
  },
  dayColumn: { width: 80 },
  irrigationColumn: { width: 100 },
  costColumn: { width: 90 },
  totalColumn: { width: 100 },
  statusColumn: { width: 60 },
  dayText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1D1D1F',
  },
  dateText: {
    fontSize: 11,
    color: '#8E8E93',
    marginTop: 2,
  },
  irrigationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#009245',
    textAlign: 'center',
  },
  subText: {
    fontSize: 11,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 2,
  },
  costText: {
    fontSize: 13,
    color: '#1D1D1F',
    textAlign: 'center',
  },
  totalText: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  statusBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1D1D1F',
  },
  summarySubtext: {
    fontSize: 11,
    color: '#8E8E93',
    marginTop: 2,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1D1D1F',
    textAlign: 'center',
  },
  summaryTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  co2Text: {
    fontSize: 10,
    color: '#8E8E93',
    textAlign: 'center',
  },
  footer: {
    padding: 16,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#8E8E93',
    marginLeft: 8,
    flex: 1,
  },
});

export default CostAnalysisTable;
