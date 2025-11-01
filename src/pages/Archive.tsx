import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Image, Video, File } from "lucide-react";

const documents = [
  { name: "Family Constitution 2024", type: "pdf", size: "2.3 MB", date: "Mar 15, 2025" },
  { name: "Annual Meeting Minutes", type: "pdf", size: "1.8 MB", date: "Feb 28, 2025" },
  { name: "Reunion Photos 2024", type: "image", size: "45.2 MB", date: "Jun 20, 2024" },
  { name: "Heritage Documentary", type: "video", size: "1.2 GB", date: "Dec 10, 2024" },
  { name: "Birth Certificates", type: "folder", size: "12 files", date: "Various" },
  { name: "Property Documents", type: "pdf", size: "5.4 MB", date: "Jan 5, 2024" },
];

const getIcon = (type: string) => {
  switch (type) {
    case "pdf":
      return FileText;
    case "image":
      return Image;
    case "video":
      return Video;
    default:
      return File;
  }
};

export default function Archive() {
  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Family Archive</h1>
          <p className="text-muted-foreground text-lg">Preserving memories and important documents</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {documents.map((doc, index) => {
            const Icon = getIcon(doc.type);
            return (
              <Card key={index} className="overflow-hidden transition-all hover:shadow-medium border-border/50 group cursor-pointer">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-start space-x-3 sm:space-x-4">
                    <div className="p-2 sm:p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors flex-shrink-0">
                      <Icon className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm sm:text-base font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                        {doc.name}
                      </h3>
                      <div className="mt-1.5 sm:mt-2 space-y-0.5 sm:space-y-1">
                        <p className="text-xs sm:text-sm text-muted-foreground">{doc.size}</p>
                        <p className="text-xs text-muted-foreground">{doc.date}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
