const preview=process.env.STATIC_PREVIEW==='1'
export default {
 reactStrictMode:true, poweredByHeader:false, trailingSlash:true,
 ...(preview?{output:'export'}:{}),
 env:{ NEXT_PUBLIC_STATIC_PREVIEW: preview?'1':'0' },
 images:{unoptimized:preview},
 devIndicators:false
}
