from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
import torch
# Load tokenizer and model from Hugging Face Hub
# model_name = "KhanjanSanghavi/bart-finetuned"
model_name = "KhanjanSanghavi/bart-finetuned-continued"


tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForSeq2SeqLM.from_pretrained(model_name)

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model.to(device)

def generate_response(prompt: str, max_length: int = 256) -> str:
    """Generate response using fine-tuned BART model"""
    inputs = tokenizer(prompt, return_tensors="pt", truncation=True, padding=True).to(device)
    outputs = model.generate(**inputs, max_length=max_length, num_beams=4, early_stopping=True)
    return tokenizer.decode(outputs[0], skip_special_tokens=True)