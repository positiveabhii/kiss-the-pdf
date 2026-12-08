Pod::Spec.new do |s|
  s.name           = 'KissPdfRender'
  s.version        = '0.1.0'
  s.summary        = 'Renders PDF pages to images on the device with PDFKit.'
  s.description    = 'Local Expo module for KissThePDF: page count, page sizes and page rendering, all on device.'
  s.author         = 'KissThePDF contributors'
  s.license        = 'MIT'
  s.homepage       = 'https://www.kissthepdf.space'
  s.platforms      = { :ios => '16.4' }
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.frameworks = 'PDFKit', 'UIKit'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
