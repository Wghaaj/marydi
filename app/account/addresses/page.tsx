"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { authClient } from "@/app/lib/auth-client";
import { getData } from "country-list";

type Address = {
  id: number;
  label: string | null;
  firstName: string;
  lastName: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  postcode: string;
  country: string;
  isDefault: boolean;
};

const emptyForm = {
  label: "",
  firstName: "",
  lastName: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  postcode: "",
  country: "GB",
  isDefault: false,
};

export default function AddressesPage() {
  const { data: session } = authClient.useSession();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const countries = getData().sort((a, b) => a.name.localeCompare(b.name));


  async function loadAddresses() {
    const response = await fetch("/api/account/addresses");
    const data = response.ok ? await response.json() : [];
    setAddresses(data);
    setLoading(false);
  }

  useEffect(() => {
    loadAddresses();
  }, []);

  function openNewAddress() {
    setEditingId(null);
    setError("");
    setForm({
      ...emptyForm,
      firstName: session?.user.firstName || "",
      lastName: session?.user.lastName || "",
    });
    setShowForm(true);
  }

  function editAddress(address: Address) {
    setEditingId(address.id);
    setError("");
    setForm({
      label: address.label || "",
      firstName: address.firstName,
      lastName: address.lastName,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 || "",
      city: address.city,
      postcode: address.postcode,
      country: address.country,
      isDefault: address.isDefault,
    });
    setShowForm(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const url = editingId ? `/api/account/addresses/${editingId}` : "/api/account/addresses";
    const method = editingId ? "PATCH" : "POST";

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Unable to save address.");
      setSaving(false);
      return;
    }

    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setSaving(false);
    await loadAddresses();
  }

  async function deleteAddress(id: number) {
    if (!window.confirm("Delete this address?")) return;

    const response = await fetch(`/api/account/addresses/${id}`, { method: "DELETE" });

    if (response.ok) await loadAddresses();
  }

  async function makeDefault(address: Address) {
    const response = await fetch(`/api/account/addresses/${address.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...address, isDefault: true }),
    });

    if (response.ok) await loadAddresses();
  }

  if (loading) return <div>Loading...</div>;

  return (
    

    <div className="mx-12!">
      <Link href="/account" className="text-sm text-black/50 hover:text-[#683c51]">← BACK TO ACCOUNT</Link>

      <div className="mt-8!">
        <div className="m-0!">
          <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">MY ACCOUNT</p>
          <h1 className="font-serif text-5xl mt-3!">Addresses</h1>
          <p className="text-sm text-black/50 mt-3!">Manage your saved delivery addresses.</p>
        </div>

        {!showForm && (
          <button onClick={openNewAddress} className="h-[48px] ml-12! mt-5! rounded-full bg-[#683c51] px-7 text-sm font-semibold text-white">
            ADD NEW ADDRESS
          </button>
        )}
      </div>

      {showForm && (
            <form onSubmit={handleSubmit} className="mt-10! w-[min(700px,100%)] box-border rounded-[24px] border border-black/10 p-4 sm:p-6">          <div className="flex justify-between items-center">
            <h2 className="font-serif text-2xl m-0!">{editingId ? "Edit Address" : "New Address"}</h2>
            <button type="button" onClick={() => setShowForm(false)} className="text-sm text-black/50 hover:text-black m-0!">CANCEL</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-6!">
            <div className="sm:col-span-2 m-0! flex flex-col ">
              <label className="text-sm font-medium m-0!">Label</label>
              <input value={form.label} onChange={e => setForm({ ...form, label: e.target.value })} placeholder="Home, Work..."
                className="w-[50%] h-[52px] mt-2! m-0! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
            </div>

            <div className="m-0!">
              <label className="text-sm font-medium">First name</label>
              <input required value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })}
                className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
            </div>

            <div className="m-0!">
              <label className="text-sm font-medium">Last name</label>
              <input required value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })}
                className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
            </div>

            <div className="sm:col-span-2 m-0!">
              <label className="text-sm font-medium">Address line 1</label>
              <input required value={form.addressLine1} onChange={e => setForm({ ...form, addressLine1: e.target.value })}
                className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
            </div>

            <div className="sm:col-span-2 m-0!">
              <label className="text-sm font-medium">Address line 2</label>
              <input value={form.addressLine2} onChange={e => setForm({ ...form, addressLine2: e.target.value })}
                className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
            </div>

            <div className="m-0!">
              <label className="text-sm font-medium">City</label>
              <input required value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}
                className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
            </div>

            <div className="m-0!">
              <label className="text-sm font-medium">Postcode</label>
              <input required value={form.postcode} onChange={e => setForm({ ...form, postcode: e.target.value.toUpperCase() })}
                className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]" />
            </div>

            <div className="m-0!">
            <label className="text-sm font-medium">Country</label>
            <select value={form.country} onChange={e => setForm({ ...form, country: e.target.value })}
                className="w-full h-[52px] mt-2! rounded-[16px] border border-black/15 px-4 outline-none focus:border-[#914c68]">
                {countries.map(country => <option key={country.code} value={country.code}>{country.name}</option>)}
            </select>
            </div>
          </div>

          <label className="flex items-center gap-3 mt-6! text-sm cursor-pointer max-w-[fit-content] m-0!">
            <input type="checkbox" checked={form.isDefault} onChange={e => setForm({ ...form, isDefault: e.target.checked })} />
            Set as default address
          </label>

          {error && <p className="text-sm text-red-600 mt-4!">{error}</p>}

          <button disabled={saving} className="w-full sm:w-auto h-[52px] mt-6! rounded-full bg-[#683c51] px-8 text-sm font-semibold text-white disabled:opacity-50">
            {saving ? "SAVING..." : editingId ? "SAVE CHANGES" : "SAVE ADDRESS"}
          </button>
        </form>
      )}

      {!showForm && addresses.length === 0 && (
        <div className="mt-10! max-w-[700px] rounded-[24px] border border-black/10 p-8 text-center">
          <h2 className="font-serif text-2xl">No saved addresses</h2>
          <p className="text-sm text-black/50 mt-2!">Add an address to make future orders quicker.</p>
        </div>
      )}

      {!showForm && addresses.length > 0 && (
  <div className="mt-10! flex flex-wrap gap-5 justify-start">
    {addresses.map(address => (
      <div key={address.id} className="w-full sm:w-[360px] rounded-[24px] border border-black/10 p-6">
        <div className="flex items-center gap-2">
          <h2 className="font-serif text-2xl">{address.label || "Address"}</h2>
          {address.isDefault && <span className="rounded-full bg-[#914c68]/10 px-3 py-1 text-[11px] font-semibold text-[#683c51]">DEFAULT</span>}
        </div>

        <p className="text-sm font-medium mt-4!">{address.firstName} {address.lastName}</p>
        <p className="text-sm text-black/60 mt-2!">{address.addressLine1}</p>
        {address.addressLine2 && <p className="text-sm text-black/60">{address.addressLine2}</p>}
        <p className="text-sm text-black/60">{address.city}</p>
        <p className="text-sm text-black/60">{address.postcode}</p>

        <div className="flex flex-wrap gap-4 mt-6! pt-4! border-t border-black/10">
          <button onClick={() => editAddress(address)} className="text-xs font-semibold text-[#683c51]">EDIT</button>
          {!address.isDefault && <button onClick={() => makeDefault(address)} className="text-xs font-semibold text-[#683c51]">SET DEFAULT</button>}
          <button onClick={() => deleteAddress(address.id)} className="text-xs font-semibold text-red-600">DELETE</button>
        </div>
      </div>
    ))}

    <button onClick={openNewAddress} className="w-full sm:w-[360px] min-h-[220px] rounded-[24px] border border-dashed border-black/20 flex flex-col items-center justify-center hover:border-[#914c68] transition">
      <span className="text-3xl font-light text-[#683c51]">+</span>
      <span className="text-sm font-semibold text-[#683c51] mt-2!">ADD ANOTHER ADDRESS</span>
    </button>
  </div>
)}
    </div>
  );
}