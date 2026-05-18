import React, { useState } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  Modal,
  Pressable,
  TextInput,
  FlatList,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AntDesign } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import { useOrders, fmtINR } from "../context/OrderContext";

/* ── icon → type label ── */
const iconToType = (icon) =>
  icon === "iron"
    ? "steel"
    : icon === "package-variant"
    ? "cement"
    : "both";

/* ─────────────────────────────
   Tab Bar
───────────────────────────── */
const TabBar = ({ active, onChange }) => (
  <View style={styles.tabBar}>
    {["Companies", "Products"].map((t) => (
      <TouchableOpacity
        key={t}
        style={[styles.tab, active === t && styles.tabActive]}
        onPress={() => onChange(t)}
      >
        <Text style={[styles.tabText, active === t && styles.tabTextActive]}>
          {t}
        </Text>
      </TouchableOpacity>
    ))}
  </View>
);

/* ─────────────────────────────
   Main Screen
───────────────────────────── */
export default function CreateItem({ navigation }) {
  const {
    companies,
    addCompany,
    editCompany,
    deleteCompany,
    catalog,
    addCatalogItem,
    editCatalogItem,
    deleteCatalogItem,
  } = useOrders();

  const [activeTab, setActiveTab] = useState("Companies");
  const [openModal, setOpenModal] = useState(false);

  /* shared fields */
  const [name, setName] = useState("");
  const [itemType, setItemType] = useState("steel");

  /* product-only fields */
  const [unit, setUnit] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");

  /* editing trackers */
  const [editingCompany, setEditingCompany] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);

  const [hide,setHide] = useState(false);

  /* ── helpers ── */
  const resetFields = () => {
    setName("");
    setItemType("steel");
    setUnit("");
    setUnitPrice("");
    setSelectedCompany("");
    setEditingCompany(null);
    setEditingProduct(null);
  };

  const closeModal = () => {
    resetFields();
    setOpenModal(false);
  };

  const openNew = () => {
    resetFields();
    setOpenModal(true);
  };

  const openEditCompany = (c) => {
    setName(c);
    setEditingCompany(c);
    setOpenModal(true);
  };

  const openEditProduct = (item) => {
    setName(item.name);
    setUnit(item.unit);
    setUnitPrice(String(item.unitPrice));
    setItemType(iconToType(item.icon));
    setSelectedCompany(item.company || "");
    setEditingProduct(item.id);
    setOpenModal(true);
  };

  const handleSave = () => {
    if (!name.trim()) return;

    if (activeTab === "Companies") {
      if (editingCompany !== null) {
        editCompany(editingCompany, name);
      } else {
        addCompany(name);
      }
    } else {
      const payload = {
        name,
        unit,
        unitPrice,
        type: itemType,
        company: selectedCompany,
      };

      if (editingProduct !== null) {
        editCatalogItem(editingProduct, payload);
      } else {
        addCatalogItem(payload);
      }
    }

    closeModal();
  };

  const renderCompanySection = ({ item }) => {
    const companyProducts = catalog.filter(
      (p) => p.company === item
    );

    return (
      <View style={styles.companySection}>
        {/* Company Header */}
        <View style={styles.companyHeader}>
          <View style={styles.companyLeft}>
            <View style={styles.companyDot} />
            <Text style={styles.companyTitle}>{item}</Text>
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity onPress={() => openEditCompany(item)}>
              <AntDesign name="edit" size={20} color="#2563eb" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => deleteCompany(item)}
              style={{ marginLeft: 12 }}
            >
              <AntDesign name="delete" size={20} color="#ef4444" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Products */}
        {companyProducts.length === 0 ? (
          <Text style={styles.noProducts}>
            No products added
          </Text>
        ) : (
          companyProducts.map((product) => (
            <View>
              <TouchableOpacity onPress={() => setHide(!hide)} style={{marginTop:10,marginBottom:4}}>
                  <Text style={{ color: "#2563eb" }}>
                    {hide ? 'Show' : 'Hide'}
                  </Text>
                </TouchableOpacity>
            <View key={product.id} style={[styles.productCard, { display: hide ? 'none' : 'flex' }]}>
              
              <View style={{ flex: 1 }}>
                
                <Text style={styles.titleText}>
                  {product.name}
                </Text>
                <Text style={styles.descText}>
                  {product.unit} · {fmtINR(product.unitPrice)}
                </Text>

                <Text style={styles.typeText}>
                  {iconToType(product.icon).toUpperCase()}
                </Text>
              </View>

              
            </View>
            </View>
          ))
        )}
      </View>
    );
  };

  const isCompanyTab = activeTab === "Companies";

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                <MaterialCommunityIcons name="arrow-left" size={24} color="#111" />
              </TouchableOpacity>
      <TabBar active={activeTab} onChange={setActiveTab} />

      {isCompanyTab ? (
        <FlatList
          data={companies}
          renderItem={renderCompanySection}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No companies yet. Tap + to add one.
            </Text>
          }
        />
      ) : (
        <FlatList
          data={catalog}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={styles.itemCard}>
              <View style={[styles.dot, { backgroundColor: "#7c3aed" }]} />

              <View style={{ flex: 1 }}>
                <Text style={styles.titleText}>
                  {item.name}
                </Text>

                <Text style={styles.descText}>
                  {item.company}
                </Text>

                <Text style={styles.descText}>
                  {item.unit} · {fmtINR(item.unitPrice)}
                </Text>
              </View>

              <View style={styles.actionsRow}>
                <TouchableOpacity
                  onPress={() => openEditProduct(item)}
                >
                  <AntDesign
                    name="edit"
                    size={20}
                    color="#2563eb"
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => deleteCatalogItem(item.id)}
                  style={{ marginLeft: 12 }}
                >
                  <AntDesign
                    name="delete"
                    size={20}
                    color="#ef4444"
                  />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {/* ── Modal ── */}
      <Modal transparent visible={openModal} animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {isCompanyTab
                ? editingCompany
                  ? "Edit Company"
                  : "Add Company"
                : editingProduct !== null
                ? "Edit Product"
                : "Add Product"}
            </Text>

            {/* Name */}
            <TextInput
              placeholder={
                isCompanyTab
                  ? "Company Name *"
                  : "Product Name *"
              }
              value={name}
              onChangeText={setName}
              style={styles.input}
            />

            {/* Product fields */}
            {!isCompanyTab && (
              <>
                <TextInput
                  placeholder="Unit (MT, Kg, Bag)"
                  value={unit}
                  onChangeText={setUnit}
                  style={styles.input}
                />

                <TextInput
                  placeholder="Unit Price (₹)"
                  value={unitPrice}
                  onChangeText={setUnitPrice}
                  keyboardType="numeric"
                  style={styles.input}
                />

                {/* Company Picker */}
                <Text style={styles.pickerLabel}>
                  Company
                </Text>

                <View style={styles.pickerWrap}>
                  <Picker
                    selectedValue={selectedCompany}
                    onValueChange={setSelectedCompany}
                  >
                    <Picker.Item
                      label="Select Company"
                      value=""
                    />

                    {companies.map((company) => (
                      <Picker.Item
                        key={company}
                        label={company}
                        value={company}
                      />
                    ))}
                  </Picker>
                </View>
              </>
            )}

            {/* Type Picker */}
            <Text style={styles.pickerLabel}>Type</Text>

            <View style={styles.pickerWrap}>
              <Picker
                selectedValue={itemType}
                onValueChange={setItemType}
              >
                <Picker.Item label="Steel" value="steel" />
                <Picker.Item label="Cement" value="cement" />
                <Picker.Item label="Both" value="both" />
              </Picker>
            </View>

            {/* Buttons */}
            <View style={styles.actions}>
              <Pressable
                style={[styles.btn, styles.cancelBtn]}
                onPress={closeModal}
              >
                <Text style={styles.btnText}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                style={[styles.btn, styles.saveBtn]}
                onPress={handleSave}
              >
                <Text style={styles.btnText}>
                  {editingCompany ||
                  editingProduct !== null
                    ? "Save"
                    : "Add"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={openNew}
      >
        <AntDesign name="plus" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

/* ─────────────────────────────
   Styles
───────────────────────────── */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    paddingTop: 60,
  },

  /* Tabs */
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    marginBottom: 8,
  },

  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
  },

  tabActive: {
    borderBottomWidth: 3,
    borderBottomColor: "#2563eb",
  },

  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#9ca3af",
  },

  tabTextActive: {
    color: "#2563eb",
  },

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
    paddingTop: 10,
  },

  emptyText: {
    textAlign: "center",
    color: "#9ca3af",
    marginTop: 60,
    fontSize: 14,
  },

  companySection: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 18,
    marginBottom: 18,
    elevation: 3,
  },

  companyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  companyLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  companyDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#2563eb",
    marginRight: 12,
  },

  companyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },

  noProducts: {
    marginTop: 16,
    color: "#9ca3af",
    fontSize: 13,
  },

  productCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
    marginTop: 12,
  },

  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginVertical: 6,
    padding: 16,
    borderRadius: 18,
    elevation: 3,
  },

  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 14,
  },

  titleText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },

  descText: {
    marginTop: 3,
    fontSize: 13,
    color: "#6b7280",
  },

  typeText: {
    marginTop: 5,
    fontSize: 11,
    fontWeight: "700",
    color: "#7c3aed",
  },

  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.45)",
  },

  modalCard: {
    width: "88%",
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 22,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
    textAlign: "center",
    color: "#111827",
  },

  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    padding: 13,
    marginBottom: 14,
    backgroundColor: "#f9fafb",
    fontSize: 14,
    color: "#111827",
  },

  pickerLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6b7280",
    marginBottom: 6,
  },

  pickerWrap: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 18,
    backgroundColor: "#f9fafb",
  },

  actions: {
    flexDirection: "row",
    gap: 10,
  },

  btn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  cancelBtn: {
    backgroundColor: "#ef4444",
  },

  saveBtn: {
    backgroundColor: "#2563eb",
  },

  btnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },

  fab: {
    position: "absolute",
    bottom: 25,
    right: 25,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#111827",
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
  },
    backBtn: { width: 20, height: 20, marginLeft:16, marginBottom:8 },
});