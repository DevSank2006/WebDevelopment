import { useEffect, useMemo, useState } from 'react';
import { Check, Clock3, ShieldCheck, X } from 'lucide-react';
import {getProfileChangeRequests,rejectProfileRequest,approveProfileRequest } from './AdminBackendApi.js';
import {
  AdminPageLayout,
  AdminStatusBadge,
  adminCardClass,
  adminInputClass,
} from './AdminPageLayout.jsx';

function ReviewDialog({ request, onClose, onReview }) {
 

    const[remark,setReMarks]=useState("");
    const [remarkError, setRemarkError] = useState("");

  

  


 async function reject(reqId, remark) {
  if (reqId == null) {
    setRemarkError("Invalid request ID.");

    return;
  }

  if (!remark.trim()) {
    setRemarkError("Please provide a rejection reason.");
    return;
  }

  try {
    await rejectProfileRequest(reqId, remark);
    onClose();
    window.location.reload();
  } catch (error) {
    console.error("Rejection failed:", error);
    setRemarkError(
      error.response?.data?.message || "Failed to reject the request. Please try again."
    );
  }
}


  const approve = async (reqId) => {
    const res=await approveProfileRequest(reqId);
      onClose();
      window.location.reload();
};





  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/70 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="credential-review-title"
        className="glass-strong my-auto w-full max-w-xl rounded-3xl p-5 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
              Credential request review
            </p>
            <h2 id="credential-review-title" className="mt-1 font-display text-xl font-semibold">
              {request.userName}
            </h2>
            <p className="mt-1 break-all text-sm text-slate-400">{request.userEmail}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close review" className="rounded-full p-2 text-slate-400 hover:bg-white/10">
            <X size={18} />
          </button>
        </div>

        <dl className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/5 p-3">
            <dt className="text-xs text-slate-500">Credential</dt>
            <dd className="mt-1 text-sm">{request.field}</dd>
          </div>
          <div className="rounded-xl border border-white/5 p-3">
            <dt className="text-xs text-slate-500">Request date</dt>
            <dd className="mt-1 text-sm">{new Date(request.requestedAt).toLocaleString()}</dd>
          </div>
          <div className="rounded-xl border border-white/5 p-3">
            <dt className="text-xs text-slate-500">Current value</dt>
            <dd className="mt-1 break-all text-sm">{request.field=="PASSWORD" ?"Existing Password":request.oldValue}</dd>
          </div>
          <div className="rounded-xl border border-blue-300/10 bg-blue-300/[.04] p-3">
            <dt className="text-xs text-slate-500">Requested value</dt>
            <dd className="mt-1 break-all text-sm text-blue-100">{request.field=="PASSWORD" ?"New Password":request.newValue}</dd>
          </div>
          <div className="rounded-xl border border-white/5 p-3 sm:col-span-2">
            <dt className="text-xs text-slate-500">User verification</dt>
            <dd className={`mt-1 text-sm 'text-emerald-200`}>
              { 'Verified'}
            </dd>
          </div>
        </dl>
        <label className="mt-4 block text-sm text-slate-300">
          Rejection reason <span className="text-slate-500">(required to reject)</span>
          <textarea
            rows={2}
            value={remark}
            onChange={(event) => {
  setReMarks(event.target.value);
  setRemarkError("");
  
}}    


            placeholder="Tell the user what needs to be corrected"
            className={adminInputClass}
          />
          {remarkError && (
  <p className="mt-2 text-sm text-rose-300">
    {remarkError}
  </p>
)}
        </label>
        

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={()=>{
            reject(request.id,remark)
          }} className="inline-flex items-center gap-2 rounded-xl border border-rose-300/20 px-4 py-2.5 text-sm text-rose-200 hover:bg-rose-300/10">
            <X size={15} /> Reject
          </button>
          <button type="button" onClick={()=>{
            approve(request.id)
          }} className="inline-flex items-center gap-2 rounded-xl bg-emerald-400/15 px-4 py-2.5 text-sm text-emerald-100 hover:bg-emerald-400/25">
            <Check size={15} /> Approve
          </button>
        </div>
      </section>
    </div>
  );
}

export default function AdminCredentialRequestsPage() {
  const [requests, setRequests] = useState([]);
  const[filter,setFilter]=useState("PENDING");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [error, setError] = useState('');
    const [visibleRequests,setVisibleRequest] = useState([]);
    


function filterList(status){
      if(status==="PENDING"){
        const data=requests.filter((user)=>{
        return user.status=="PENDING"
      })
      setVisibleRequest(data)
      window.location.reload();
      }else{
        setVisibleRequest(requests);
      }

      setFilter(status)
      
      
  }


  

  
async function getAllReq(){
    const response = await getProfileChangeRequests();
    setRequests(response.data)
    const pending=response.data.filter((user)=>user.status=="PENDING");
setVisibleRequest(pending)

return;
}

useEffect(()=>{
getAllReq()  
},[])

useEffect(()=>{
 console.log(visibleRequests)

},[visibleRequests])



  return (
    <AdminPageLayout
      title="Credential approvals"
      description="Review requested email and phone changes before they take effect."
    >
      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-rose-300/10 p-3 text-sm text-rose-200">
          {error}
        </p>
      )}

      <section className={adminCardClass}>
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-semibold">Credential requests</h2>
            <p className="mt-1 text-sm text-slate-400">
             
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-amber-300/10 p-3 text-amber-200">
            <Clock3 size={18} />
            <span
            
            className="text-sm">{requests.filter((user) => user.status === "PENDING").length} pending</span>
          </div>
        </div>

        <div className="mb-4 flex gap-2">
          {[
            ['PENDING', 'Pending'],
            ['ALL', 'All requests'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() =>filterList(value) }
              className={`rounded-full px-4 py-2 text-sm ${filter === value ? 'bg-blue-500 text-white' : 'border border-white/10 text-slate-300 hover:bg-white/5'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {requests.length === 0 ? (
          <div className="rounded-2xl border border-emerald-300/10 bg-emerald-300/[.03] p-8 text-center">
            <ShieldCheck className="mx-auto text-emerald-200" />
            <p className="mt-3 font-medium">No requests to show</p>
            <p className="mt-1 text-sm text-slate-500">There are no requests in this view.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-white/10 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-3 pr-4 font-medium">User</th>
                  <th className="py-3 pr-4 font-medium">Request</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 pr-4 font-medium">Request date</th>
                  <th className="py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {visibleRequests.map((request) => (
                  <tr key={request.id}>
                    <td className="py-4 pr-4">
                      <p className="font-medium text-white">{request.userName}</p>
                      <p className="text-xs text-slate-500">{request.userEmail}</p>
                    </td>
                    <td className="py-4 pr-4 text-slate-300">{request.field}</td>
                    <td className="py-4 pr-4"><AdminStatusBadge status={request.status} /></td>
                    <td className="py-4 pr-4 text-slate-400">
                      {new Date(request.requestedAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 text-right">
                      {request.status === 'PENDING' ? (
                        <button
                          type="button"
                          onClick={() => setSelectedRequest(request)}
                          className="rounded-xl border border-white/10 px-3 py-2 text-xs text-blue-100 hover:bg-white/5"
                        >
                          Review
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500">Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedRequest && (
        <ReviewDialog
          request={selectedRequest}
          onClose={() =>{
            console.log("closed");
             setSelectedRequest(null)
          }}
        />
      )}
    </AdminPageLayout>
  );
}
